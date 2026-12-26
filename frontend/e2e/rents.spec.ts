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
  openAs,
  type Account,
} from "./helpers";

async function ask(page: Page, postId: string, from: string, to: string, price = "4000") {
  await page.goto(`/posts/${postId}`);
  await page.getByLabel("From").fill(from);
  await page.getByLabel("To", { exact: true }).fill(to);
  await page.getByLabel("Agreed price").fill(price);
  await page.getByRole("button", { name: "Start a rent" }).click();
}

/** Makes a rent with the API and moves it through the given steps. */
async function newRent(owner: Account, renter: Account, steps: string[] = []) {
  const post = await newPost(owner, "OFFER");
  const rent = await callApi<{ id: string }>("/rents", renter.token, {
    post_id: post.id,
    start_date: dayFromToday(0),
    end_date: dayFromToday(2),
    agreed_price: 400000,
  });
  for (const step of steps) {
    const token = step === "end" ? renter.token : owner.token;
    await callApi(`/rents/${rent.id}/${step}`, token, {});
  }
  return { post, id: rent.id };
}

test("the whole rent: ask, confirm, hand over, end and review", async ({ page, browser }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const post = await newPost(owner, "OFFER");
  await logIn(page, renter.email);
  await ask(page, post.id, dayFromToday(0), dayFromToday(3));
  await expect(page).toHaveURL(/\/rents\//);
  const rentUrl = page.url();
  await expect(page.getByText("Tk 4,000 /day · Tk 16,000")).toBeVisible();
  await expect(page.getByText("Contact is locked")).toBeVisible();
  await expect(page.getByText(`Waiting for ${owner.name} to answer.`)).toBeVisible();
  expect(await page.content()).not.toContain(owner.phone);

  const ownerPage = await openAs(browser, owner.email);
  await expect(ownerPage.getByText("1 rent request", { exact: true })).toBeVisible();
  await confirmClick(ownerPage, "Confirm");
  await expect(ownerPage.getByText("No requests waiting")).toBeVisible();
  await expect(ownerPage.getByText(`Booked · ${renter.name}`)).toBeVisible();

  await ownerPage.goto(rentUrl);
  await expect(ownerPage.getByText(renter.phone)).toBeVisible();
  await confirmClick(ownerPage, "Vehicle handed over");
  await expect(ownerPage.getByText("day 1 of 4")).toBeVisible();

  await page.reload();
  await expect(page.getByText(owner.phone)).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel rent" })).toHaveCount(0);
  await confirmClick(page, "End rent, vehicle returned");
  await page.getByRole("link", { name: `Review ${owner.name}` }).click();

  await page.getByRole("button", { name: "Post review" }).click();
  await expect(page.getByText("Choose 1 to 5 stars")).toBeVisible();
  await expect(page.getByText("Write a few words about the rent")).toBeVisible();
  await page.getByRole("radio", { name: "5 stars" }).check({ force: true });
  await page.getByLabel("Comment").fill("Clean car, on time.");
  await page.getByRole("button", { name: "Post review" }).click();
  await expect(page.getByText("You reviewed this rent.")).toBeVisible();
  await expect(page.getByText("Clean car, on time.")).toBeVisible();
  await expect(page.getByText("1 review from finished rents")).toBeVisible();

  const guest = await (await browser.newContext()).newPage();
  await guest.goto(`http://localhost:3000/posts/${post.id}`);
  await expect(guest.getByText("Clean car, on time.")).toBeVisible();
  await expect(guest.getByText("5.0")).toBeVisible();
});

test("the form refuses wrong and booked days", async ({ page }) => {
  const [owner, renter, other] = [
    await newAccount("OWNER", "Omar"),
    await newAccount("RENTER", "Rima"),
    await newAccount("RENTER", "Rafi"),
  ];
  const post = await newPost(owner, "OFFER", {
    dateFrom: dayFromToday(1),
    dateTo: dayFromToday(20),
  });
  const booked = await callApi<{ id: string }>("/rents", other.token, {
    post_id: post.id,
    start_date: dayFromToday(5),
    end_date: dayFromToday(7),
  });
  await callApi(`/rents/${booked.id}/confirm`, owner.token, {});

  await logIn(page, renter.email);
  await page.goto(`/posts/${post.id}`);
  await expect(page.getByText("Already booked:")).toBeVisible();
  await page.getByRole("button", { name: "Start a rent" }).click();
  await expect(page.getByText("Choose the first day")).toBeVisible();
  await expect(page.getByText("Choose the last day")).toBeVisible();

  await ask(page, post.id, dayFromToday(0), dayFromToday(2));
  await expect(page.getByText(/^Free from/)).toBeVisible();
  await ask(page, post.id, dayFromToday(3), dayFromToday(2));
  await expect(page.getByText("Must be on or after the first day")).toBeVisible();
  await ask(page, post.id, dayFromToday(18), dayFromToday(21));
  await expect(page.getByText(/^Free until/)).toBeVisible();
  await ask(page, post.id, dayFromToday(6), dayFromToday(9));
  await expect(page.locator("#startDate-note")).toContainText("Already booked");
  await ask(page, post.id, dayFromToday(8), dayFromToday(9), "0");
  await expect(page.getByText(/Use a whole number/)).toBeVisible();
  await ask(page, post.id, dayFromToday(8), dayFromToday(9));
  await expect(page).toHaveURL(/\/rents\//);
});

test("days that were booked a moment ago are refused by the API", async ({ page }) => {
  const [owner, renter, other] = [
    await newAccount("OWNER", "Omar"),
    await newAccount("RENTER", "Rima"),
    await newAccount("RENTER", "Rafi"),
  ];
  const post = await newPost(owner, "OFFER");
  await logIn(page, renter.email);
  await page.goto(`/posts/${post.id}`);
  const fast = await callApi<{ id: string }>("/rents", other.token, {
    post_id: post.id,
    start_date: dayFromToday(1),
    end_date: dayFromToday(3),
  });
  await callApi(`/rents/${fast.id}/confirm`, owner.token, {});

  await page.getByLabel("From").fill(dayFromToday(2));
  await page.getByLabel("To", { exact: true }).fill(dayFromToday(4));
  await page.getByRole("button", { name: "Start a rent" }).click();
  await expect(page.getByText("These dates are already booked")).toBeVisible();
});

test("the form is only for the right people", async ({ page, browser }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const [offer, wanted] = [await newPost(owner, "OFFER"), await newPost(renter, "REQUEST")];

  await page.goto(`/posts/${offer.id}`);
  await page.getByRole("link", { name: "Log in to rent" }).click();
  await expect(page).toHaveURL(`/login?next=/posts/${offer.id}`);

  const otherOwner = await openAs(browser, (await newAccount("OWNER", "Omi")).email);
  await otherOwner.goto(`/posts/${offer.id}`);
  await expect(otherOwner.getByText("Only renters can ask for this vehicle.")).toBeVisible();
  const otherRenter = await openAs(browser, (await newAccount("RENTER", "Rafi")).email);
  await otherRenter.goto(`/posts/${wanted.id}`);
  await expect(otherRenter.getByText("Only owners can answer this request.")).toBeVisible();

  await logIn(page, owner.email);
  await page.goto(`/posts/${wanted.id}`);
  await expect(page.getByRole("button", { name: "Offer my vehicle" })).toBeVisible();
});

test("decline and cancel", async ({ page, browser }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const [first, second] = [await newRent(owner, renter), await newRent(owner, renter, ["confirm"])];
  await logIn(page, owner.email);
  await page.goto(`/rents/${first.id}`);
  await confirmClick(page, "Decline");
  await expect(page.getByText("This request was declined.")).toBeVisible();

  const renterPage = await openAs(browser, renter.email);
  await renterPage.goto(`/rents/${second.id}`);
  await confirmClick(renterPage, "Cancel rent");
  await expect(renterPage.getByText("This rent was cancelled.")).toBeVisible();
});

test("strangers cannot open a rent, and a review needs a finished rent", async ({
  page,
  browser,
}) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const rent = await newRent(owner, renter, ["confirm"]);
  await logIn(page, (await newAccount("RENTER", "Rafi")).email);
  for (const path of [`/rents/${rent.id}`, `/rents/${rent.id}/review`, "/rents/abc"]) {
    await page.goto(path);
    await expect(page.getByText("We could not find that page")).toBeVisible();
  }
  const renterPage = await openAs(browser, renter.email);
  await renterPage.goto(`/rents/${rent.id}/review`);
  await expect(
    renterPage.getByText("You can write a review after the rent has ended."),
  ).toBeVisible();
  await expect(renterPage.getByRole("button", { name: "Post review" })).toHaveCount(0);
});

test("my posts shows who has the vehicle", async ({ page }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const rent = await newRent(owner, renter, ["confirm", "handover"]);
  await logIn(page, owner.email);
  await page.goto("/my-posts");
  await expect(page.getByText(`With ${renter.name} until`)).toBeVisible();
  await page.getByRole("link", { name: "Open rent" }).click();
  await expect(page).toHaveURL(`/rents/${rent.id}`);
  await page.goto(`/posts/${rent.post.id}/edit`);
  await expect(page.getByText("This post has an active rent.")).toBeVisible();
});

test("admin hides a bad review", async ({ page }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const rent = await newRent(owner, renter, ["confirm", "handover", "end"]);
  await callApi("/reviews", renter.token, { rent_id: rent.id, rating: 1, comment: "Rude words" });
  await logIn(page, ADMIN);
  await page.goto(`/posts/${rent.post.id}`);
  await confirmClick(page, "Hide review");
  await expect(page.getByText("Rude words")).toHaveCount(0);
  await expect(page.getByText("No reviews yet").first()).toBeVisible();
});

test("fits a phone screen", async ({ page }) => {
  const [owner, renter] = [await newAccount("OWNER", "Omar"), await newAccount("RENTER", "Rima")];
  const rent = await newRent(owner, renter, ["confirm", "handover", "end"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await logIn(page, renter.email);
  for (const path of [`/rents/${rent.id}`, `/rents/${rent.id}/review`, "/dashboard"]) {
    await page.goto(path);
    await expectNoSidewaysScroll(page);
  }
});
