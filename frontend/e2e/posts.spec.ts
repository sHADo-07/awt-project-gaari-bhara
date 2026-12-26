import { expect, test, type Page } from "@playwright/test";
import {
  ADMIN,
  callApi,
  confirmClick,
  dayFromToday,
  expectNoSidewaysScroll,
  logIn,
  newAccount,
  newPost,
} from "./helpers";

// The smallest PNG: one pixel.
const PHOTO = {
  name: "car.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
    "base64",
  ),
};

async function fillPost(page: Page, title: string) {
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Description").fill("Clean car.\nAC works.");
  await page.getByLabel("Category").selectOption({ label: "Car" });
  await page.getByLabel("District").selectOption({ label: "Dhaka" });
}

test.describe("feed", () => {
  test("a guest can search, filter and open a post", async ({ page }) => {
    const owner = await newAccount("OWNER", "Omar");
    const post = await newPost(owner, "OFFER");
    await page.goto("/");
    await page.getByLabel("What are you looking for?").fill(post.title);
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByText("1 post", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "With driver" }).click();
    await expect(page.getByText("No posts match your search")).toBeVisible();
    await page.getByRole("link", { name: "With driver" }).click();
    await page.getByRole("heading", { name: post.title }).click();
    await expect(page).toHaveURL(`/posts/${post.id}`);
    await expect(page.getByText("Tk 4,500")).toBeVisible();
    await expect(page.getByText("Made by a test.")).toBeVisible();
    expect(await page.content()).not.toContain(owner.phone);
  });

  test("filters by price and type, and explains wrong filters", async ({ page }) => {
    const owner = await newAccount("OWNER", "Omar");
    const post = await newPost(owner, "OFFER", { pricePerDay: 123400 });
    const search = encodeURIComponent(post.title);
    await page.goto(`/?q=${search}&minPrice=1234&maxPrice=1234`);
    await expect(page.getByRole("heading", { name: post.title })).toBeVisible();
    await page.goto(`/?q=${search}&maxPrice=1233`);
    await expect(page.getByText("No posts match your search")).toBeVisible();
    await page.goto(`/?q=${search}&type=REQUEST`);
    await expect(page.getByText("No posts match your search")).toBeVisible();

    await page.goto("/?dateFrom=2027-05-10&dateTo=2027-05-01");
    await expect(page.getByText("The last day must be on or after the first day.")).toBeVisible();
    await page.goto("/?categoryId=abc&page=-4");
    await expect(page.getByText("Please check your filters")).toBeVisible();
  });
});

test("post page: 404 for unknown and wrong links", async ({ page }) => {
  for (const id of ["abc", "00000000-0000-4000-8000-000000000000"]) {
    await page.goto(`/posts/${id}`);
    await expect(page.getByText("We could not find that page")).toBeVisible();
  }
});

test.describe("writing a post", () => {
  test("checks every field", async ({ page }) => {
    const owner = await newAccount("OWNER", "Omar");
    await logIn(page, owner.email);
    await page.goto("/posts/new");
    await page.getByRole("button", { name: "Publish and add photos" }).click();
    for (const message of [
      "Write a title",
      "Write a description",
      "Choose a category",
      "Choose a district",
    ]) {
      await expect(page.getByText(message)).toBeVisible();
    }
    await page.getByLabel("Year").fill("1900");
    await expect(page.getByText(/Use a year from 1950/)).toBeVisible();
    await page.getByLabel("Seats").fill("100");
    await expect(page.getByText("Use a number from 1 to 60")).toBeVisible();
    await page.getByLabel("Price per day").fill("12.5");
    await expect(page.getByText(/Use a whole number/)).toBeVisible();
    await page.getByLabel("Available from").fill(dayFromToday(5));
    await page.getByLabel("Available to").fill(dayFromToday(4));
    await expect(page.getByText("Must be on or after the start date")).toBeVisible();
    await page.getByLabel("Title").fill("x".repeat(121));
    await expect(page.getByText("Use 120 characters at most")).toBeVisible();
  });

  test("publish, add photos, edit, clear a field and close", async ({ page }) => {
    const owner = await newAccount("OWNER", "Omar");
    const title = `My Axio ${owner.name}`;
    await logIn(page, owner.email);
    await page.goto("/posts/new");
    await expect(page.getByText("so this post is an OFFER")).toBeVisible();
    await fillPost(page, title);
    await page.getByLabel("Year").fill("2016");
    await page.getByLabel("Price per day").fill("4500");
    await expect(page.getByLabel("Live preview").getByText(title)).toBeVisible();
    await page.getByRole("button", { name: "Publish and add photos" }).click();

    await expect(page).toHaveURL(/step=photos/);
    const chooser = page.getByLabel("Choose photos");
    await chooser.setInputFiles({ ...PHOTO, name: "notes.txt", mimeType: "text/plain" });
    await expect(page.getByText("notes.txt is not a JPG, PNG or WEBP photo.")).toBeVisible();
    await chooser.setInputFiles({ ...PHOTO, buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
    await expect(page.getByText("car.png is larger than 5 MB.")).toBeVisible();
    await chooser.setInputFiles({ ...PHOTO, buffer: Buffer.from("not a photo") });
    await expect(page.getByText(/is not a JPEG, PNG or WEBP image/)).toBeVisible();
    await chooser.setInputFiles(Array.from({ length: 6 }, () => PHOTO));
    await expect(page.getByText("You can add 5 more.")).toBeVisible();
    await chooser.setInputFiles([PHOTO, PHOTO]);
    await expect(page.getByText("2 of 5")).toBeVisible();
    await confirmClick(page, "Remove");
    await expect(page.getByText("1 of 5")).toBeVisible();

    await page.getByRole("link", { name: "1 · Details" }).click();
    await expect(page.getByLabel("Year")).toHaveValue("2016");
    await page.getByLabel("Year").fill("");
    await page.getByLabel("Price per day").fill("4200");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/\/posts\/[0-9a-f-]{36}$/);
    await expect(page.getByText("Tk 4,200")).toBeVisible();
    await expect(page.getByText("2016")).toHaveCount(0);

    await page.goto("/my-posts");
    await confirmClick(page, "Close");
    await expect(page.getByLabel("Closed").getByText(title)).toBeVisible();
    await page.goto(`/?q=${encodeURIComponent(title)}`);
    await expect(page.getByText("No posts match your search")).toBeVisible();
  });

  test("a photo of exactly 5 MB can be sent", async ({ page }) => {
    const owner = await newAccount("OWNER", "Omar");
    await newPost(owner, "OFFER");
    await logIn(page, owner.email);
    await page.goto("/my-posts");
    await page.getByRole("link", { name: "Photos" }).click();
    const big = Buffer.concat([PHOTO.buffer, Buffer.alloc(5 * 1024 * 1024 - PHOTO.buffer.length)]);
    await page.getByLabel("Choose photos").setInputFiles({ ...PHOTO, buffer: big });
    await expect(page.getByText("1 of 5")).toBeVisible();
  });

  test("a renter writes a REQUEST, and nobody edits the post of another person", async ({
    page,
  }) => {
    const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
    const post = await newPost(owner, "OFFER");
    await logIn(page, renter.email);
    await page.goto(`/posts/${post.id}/edit`);
    await expect(page.getByText("We could not find that page")).toBeVisible();

    await page.goto("/posts/new");
    await expect(page.getByText("so this post is a REQUEST")).toBeVisible();
    await fillPost(page, `Wedding car ${renter.name}`);
    await page.getByLabel("I need a driver").check();
    await page.getByRole("button", { name: "Publish and add photos" }).click();
    await page.getByRole("link", { name: "Done, show my post" }).click();
    await expect(page.getByText("BUDGET")).toBeVisible();
    await expect(page.getByText("Price in chat", { exact: true })).toBeVisible();
    await expect(page.getByText("This is your post.")).toBeVisible();
  });
});

test("admin: hide a post with a reason, then bring it back", async ({ page, browser }) => {
  const owner = await newAccount("OWNER", "Omar");
  const post = await newPost(owner, "OFFER");
  await logIn(page, ADMIN);
  await page.goto("/admin/posts");
  await page.getByPlaceholder("Search by title or author").fill(owner.name);
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("1 post ·")).toBeVisible();

  await page.getByRole("button", { name: "Hide" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Hide post" }).click();
  await expect(dialog.getByText("Write a reason.")).toBeVisible();
  await dialog.getByLabel("Reason").fill("Photos do not match the vehicle");
  await dialog.getByRole("button", { name: "Hide post" }).click();
  await expect(page.getByText("Hidden: Photos do not match the vehicle")).toBeVisible();

  const guest = await (await browser.newContext()).newPage();
  await guest.goto(`http://localhost:3000/posts/${post.id}`);
  await expect(guest.getByText("We could not find that page")).toBeVisible();
  const { items } = await callApi<{ items: { hiddenReason: string }[] }>(
    "/posts/mine",
    owner.token,
  );
  expect(items[0].hiddenReason).toBe("Photos do not match the vehicle");

  await confirmClick(page, "Unhide");
  await expect(page.getByRole("button", { name: "Hide", exact: true })).toBeVisible();
  await guest.reload();
  await expect(guest.getByRole("heading", { name: post.title })).toBeVisible();
});

test("fits a phone screen", async ({ page }) => {
  const owner = await newAccount("OWNER", "Omar");
  const post = await newPost(owner, "OFFER", { title: "Verylongwordwithoutanyspace".repeat(4) });
  await page.setViewportSize({ width: 390, height: 844 });
  await logIn(page, owner.email);
  for (const path of [
    "/",
    `/posts/${post.id}`,
    "/my-posts",
    "/posts/new",
    `/posts/${post.id}/edit?step=photos`,
  ]) {
    await page.goto(path);
    await expectNoSidewaysScroll(page);
  }
});
