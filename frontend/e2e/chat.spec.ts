import { expect, test } from "@playwright/test";
import {
  callApi,
  dayFromToday,
  expectNoSidewaysScroll,
  logIn,
  newAccount,
  newPost,
  openAs,
} from "./helpers";

test("two people chat, and new messages come without a reload", async ({ page, browser }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const post = await newPost(owner, "OFFER");
  await logIn(page, renter.email);
  await page.goto(`/posts/${post.id}`);
  await page.getByRole("button", { name: "Message the owner" }).click();
  await expect(page).toHaveURL(/\/chats\//);
  await expect(page.getByText("No messages yet.")).toBeVisible();

  const box = page.getByLabel("Message", { exact: true });
  const send = page.getByRole("button", { name: "Send" });
  await expect(send).toBeDisabled();
  await box.fill("   ");
  await expect(send).toBeDisabled();
  await box.fill("Is it free on Friday?");
  await box.press("Enter");
  await expect(page.getByRole("log").getByText("Is it free on Friday?")).toBeVisible();
  await expect(box).toHaveValue("");

  const ownerPage = await openAs(browser, owner.email);
  await expect(ownerPage.getByText("Is it free on Friday?")).toBeVisible();
  await ownerPage.goto("/chats?filter=unread");
  await expect(ownerPage.getByText("Unread 1")).toBeVisible();
  await ownerPage.getByText(renter.name).click();
  await expect(ownerPage.getByRole("log").getByText("Is it free on Friday?")).toBeVisible();

  await ownerPage.getByLabel("Message", { exact: true }).fill("<b>Yes</b>, it is.");
  await ownerPage.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("log").getByText("<b>Yes</b>, it is.")).toBeVisible();

  await expect
    .poll(async () => {
      const chats = await callApi<{ unread_count: number }[]>("/conversations", owner.token);
      return chats[0].unread_count;
    })
    .toBe(0);
  await ownerPage.goto("/chats?filter=unread");
  await expect(ownerPage.getByText("Nothing unread")).toBeVisible();
});

test("the same button opens the same chat again", async ({ page }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const post = await newPost(owner, "OFFER");
  await logIn(page, renter.email);
  const openChat = async () => {
    await page.goto(`/posts/${post.id}`);
    await page.getByRole("button", { name: "Message the owner" }).click();
    await page.waitForURL(/\/chats\//);
    return page.url();
  };
  expect(await openChat()).toBe(await openChat());
});

test("an owner can write first to someone who asked to rent", async ({ page }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const post = await newPost(owner, "OFFER");
  const rent = await callApi<{ id: string }>("/rents", renter.token, {
    post_id: post.id,
    start_date: dayFromToday(1),
    end_date: dayFromToday(2),
  });
  await logIn(page, owner.email);
  await page.goto(`/rents/${rent.id}`);
  await page.getByRole("button", { name: "Open chat" }).click();
  await expect(page).toHaveURL(/\/chats\//);
  await expect(page.getByRole("heading", { name: `Rent with ${renter.name}` })).toBeVisible();
  await page.getByRole("link", { name: "Open rent" }).click();
  await expect(page).toHaveURL(`/rents/${rent.id}`);
});

test("strangers and guests stay out", async ({ page, request }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const post = await newPost(owner, "OFFER");
  const chat = await callApi<{ id: string }>("/conversations", renter.token, { post_id: post.id });

  expect((await request.get(`/api/chats/${chat.id}/messages`)).status()).toBe(401);
  await page.goto(`/posts/${post.id}`);
  await page.getByRole("link", { name: "Message the owner" }).click();
  await expect(page).toHaveURL(`/login?next=/posts/${post.id}`);

  await logIn(page, (await newAccount("RENTER", "Rafi")).email);
  await expect(page.getByText("No chats yet.")).toBeVisible();
  for (const id of [chat.id, "abc"]) {
    await page.goto(`/chats/${id}`);
    await expect(page.getByText("We could not find that page")).toBeVisible();
  }
  await page.goto("/chats");
  await expect(page.getByText("No chats yet")).toBeVisible();
});

test("a long chat loads its older messages", async ({ page }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const post = await newPost(owner, "OFFER");
  const chat = await callApi<{ id: string }>("/conversations", renter.token, { post_id: post.id });
  for (let number = 1; number <= 105; number++) {
    await callApi("/messages", renter.token, {
      conversation_id: chat.id,
      body: `Message number ${number}.`,
    });
  }
  await logIn(page, owner.email);
  await page.goto(`/chats/${chat.id}`);
  await expect(page.getByText("Message number 105.")).toBeVisible();
  await expect(page.getByText("Message number 5.")).toHaveCount(0);
  await page.getByRole("button", { name: "Show older messages" }).click();
  await expect(page.getByText("Message number 1.")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Show older messages" })).toHaveCount(0);
});

test("says so when the connection is lost, and keeps the text", async ({ page, context }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const post = await newPost(owner, "OFFER");
  const chat = await callApi<{ id: string }>("/conversations", renter.token, { post_id: post.id });
  await logIn(page, renter.email);
  await page.goto(`/chats/${chat.id}`);
  const box = page.getByLabel("Message", { exact: true });
  await box.fill("Are you there?");
  await context.setOffline(true);
  await box.press("Enter");
  await expect(page.getByText("Your message was not sent.")).toBeVisible();
  await expect(box).toHaveValue("Are you there?");
  await context.setOffline(false);
  await box.press("Enter");
  await expect(page.getByRole("log").getByText("Are you there?")).toHaveCount(1);
});

test("fits a phone screen", async ({ page }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const post = await newPost(owner, "OFFER");
  const chat = await callApi<{ id: string }>("/conversations", renter.token, { post_id: post.id });
  await callApi("/messages", renter.token, {
    conversation_id: chat.id,
    body: "Verylongwordwithoutanyspace".repeat(12),
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await logIn(page, renter.email);
  for (const path of ["/chats", `/chats/${chat.id}`]) {
    await page.goto(path);
    await expectNoSidewaysScroll(page);
  }
});
