import { expect, test } from "@playwright/test";
import {
  ADMIN,
  confirmClick,
  expectNoSidewaysScroll,
  logIn,
  newAccount,
  openAs,
  PASSWORD,
  unique,
} from "./helpers";

test.describe("who can open what", () => {
  for (const path of ["/dashboard", "/my-posts", "/posts/new", "/chats", "/profile", "/admin"]) {
    test(`a guest is sent from ${path} to the login page`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(`/login?next=${encodeURIComponent(path)}`);
    });
  }

  test("a member cannot open admin pages, and an admin has no member pages", async ({
    page,
    browser,
  }) => {
    const renter = await newAccount("RENTER", "Rima");
    await logIn(page, renter.email);
    await page.goto("/admin/users");
    await expect(page).toHaveURL("/dashboard");
    await page.goto("/login");
    await expect(page).toHaveURL("/dashboard");

    const admin = await openAs(browser, ADMIN);
    await admin.goto("/dashboard");
    await expect(admin).toHaveURL("/admin");
  });

  test("every page tells the browser our safety rules", async ({ page }) => {
    const response = await page.goto("/login");
    const headers = response!.headers();
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  test("an unknown page shows the 404 page", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(page.getByText("We could not find that page")).toBeVisible();
  });
});

test.describe("login", () => {
  test("checks the fields and shows the answer of the API", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("Enter your email")).toBeVisible();
    await expect(page.getByText("Enter your password")).toBeVisible();

    await page.getByLabel("Email").fill("karim@mail");
    await expect(page.getByText("Enter a valid email address")).toBeVisible();

    await page.getByLabel("Email").fill(ADMIN);
    await page.getByLabel("Password").fill("wrong-password1");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("Invalid email or password")).toBeVisible();
  });

  test("stops password guessing after 5 wrong tries", async ({ page }) => {
    const renter = await newAccount("RENTER", "Rima");
    await page.goto("/login");
    await page.getByLabel("Email").fill(renter.email);
    await page.getByLabel("Password").fill("wrong-password1");
    const button = page.getByRole("button", { name: "Log in" });
    for (let i = 0; i < 5; i++) {
      await button.click();
      await expect(button).toBeEnabled();
      await expect(page.getByText("Invalid email or password")).toBeVisible();
    }
    await page.getByLabel("Password").fill(PASSWORD);
    await button.click();
    await expect(page.getByText("Please wait 5 minutes")).toBeVisible();
  });

  test("log out on one device ends the login on the other device", async ({ page, browser }) => {
    const owner = await newAccount("OWNER", "Omar");
    await logIn(page, owner.email);
    const phone = await openAs(browser, owner.email);
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL("/login");
    await phone.goto("/dashboard");
    await expect(phone.getByText("Your session has ended")).toBeVisible();
  });

  test("goes back to the page the person wanted, but never to another site", async ({ page }) => {
    const owner = await newAccount("OWNER", "Omar");
    const logInFrom = async (next: string) => {
      await page.goto(`/login?next=${encodeURIComponent(next)}`);
      await page.getByLabel("Email").fill(owner.email);
      await page.getByLabel("Password").fill(PASSWORD);
      await page.getByRole("button", { name: "Log in" }).click();
    };
    await logInFrom("/my-posts");
    await expect(page).toHaveURL("/my-posts");
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL("/login");
    await logInFrom("//evil.example");
    await expect(page).toHaveURL("/dashboard");
  });

  test("keeps the token away from JavaScript, and log out ends it", async ({ page, context }) => {
    const owner = await newAccount("OWNER", "Omar");
    await logIn(page, owner.email);
    const cookie = (await context.cookies()).find(({ name }) => name === "gb_token");
    expect(cookie?.httpOnly).toBe(true);
    expect(await page.evaluate(() => document.cookie)).not.toContain("gb_token");

    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL("/login");
    await context.addCookies([cookie!]);
    await page.goto("/dashboard");
    await expect(page.getByText("Your session has ended")).toBeVisible();
  });
});

test.describe("register", () => {
  test("checks every field", async ({ page }) => {
    await page.goto("/register");
    const submit = page.getByRole("button", { name: "Create account" });
    await submit.click();
    for (const message of [
      "Enter your full name",
      "Enter your email",
      "Use a Bangladesh number like 01712345678",
      "Use 8–64 characters with a letter and a number",
      "Type the password again",
      "Please tick this box to continue",
    ]) {
      await expect(page.getByText(message, { exact: true })).toBeVisible();
    }
    await page.getByLabel("Full name").fill("Rahim123");
    await expect(page.getByText("Use letters, spaces, dots")).toBeVisible();
    await page.getByLabel("Password", { exact: true }).fill("Secret1234");
    await page.getByLabel("Confirm password").fill("Secret12345");
    await expect(page.getByText("Passwords do not match")).toBeVisible();
  });

  test("refuses a very common password", async ({ page }) => {
    const id = unique();
    await page.goto("/register");
    await page.getByLabel("Full name").fill("Nadia Islam");
    await page.getByLabel("Email").fill(`nadia${id}@example.com`);
    await page.getByLabel("Phone").fill(`016${id.slice(-8)}`);
    await page.getByLabel("Password", { exact: true }).fill("password123");
    await page.getByLabel("Confirm password").fill("password123");
    await page.getByLabel(/I agree/).check();
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.locator("#password-note")).toContainText("too common");
  });

  test("says which value is taken, then creates the account", async ({ page }) => {
    const other = await newAccount("RENTER", "Rima");
    const id = unique();
    await page.goto("/register");
    await page.getByLabel("Full name").fill("Nadia Islam");
    await page.getByLabel("Email").fill(other.email);
    await page.getByLabel("Phone").fill(`+88 016 ${id.slice(-8)}`);
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByLabel("Confirm password").fill(PASSWORD);
    await page.getByText("Post my vehicle for rent").click();
    await page.getByLabel(/I agree/).check();

    const submit = page.getByRole("button", { name: "Create account" });
    await submit.click();
    await expect(page.locator("#email-note")).toHaveText("This email is already registered");

    await page.getByLabel("Email").fill(`nadia${id}@example.com`);
    await submit.click();
    await expect(page).toHaveURL("/login");
    await logIn(page, `nadia${id}@example.com`);
    await expect(page.getByRole("heading", { name: /Nadia\./ })).toBeVisible();
  });
});

test("dashboard of a new person shows empty states", async ({ page }) => {
  const owner = await newAccount("OWNER", "Omar");
  await logIn(page, owner.email);
  await expect(page.getByText("No requests waiting")).toBeVisible();
  await expect(page.getByText("Nothing booked this week")).toBeVisible();
  await expect(page.getByText("No rents yet")).toBeVisible();
});

test("profile: change name, phone and password", async ({ page }) => {
  const [renter, other] = [await newAccount("RENTER", "Rima"), await newAccount("RENTER", "Rafi")];
  await logIn(page, renter.email);
  await page.goto("/profile");

  await page.getByLabel("Full name").fill("");
  await page.getByRole("button", { name: "Save details" }).click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
  await page.getByLabel("Full name").fill("Rima Khatun");
  await page.getByLabel("Phone").fill(other.phone);
  await page.getByRole("button", { name: "Save details" }).click();
  await expect(page.locator("#phone-note")).toHaveText("This phone number is already registered");
  await page.getByLabel("Phone").fill(renter.phone);
  await page.getByRole("button", { name: "Save details" }).click();
  await expect(page.getByRole("banner").getByText("Rima Khatun")).toBeVisible();

  const change = async (current: string) => {
    await page.getByLabel("Current password").fill(current);
    await page.getByLabel("New password", { exact: true }).fill("Changed12345");
    await page.getByLabel("Confirm new password").fill("Changed12345");
    await page.getByRole("button", { name: "Change password" }).click();
  };
  await change("wrong-password1");
  await expect(page.getByText("The current password is wrong")).toBeVisible();
  await change(PASSWORD);
  await expect(page).toHaveURL("/login");
  await logIn(page, renter.email, "Changed12345");
});

test("admin: find, suspend and restore a user", async ({ page, browser }) => {
  const owner = await newAccount("OWNER", "Omar");
  const ownerPage = await openAs(browser, owner.email);
  await logIn(page, ADMIN);
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();

  await page.goto("/admin/users");
  await page
    .getByRole("searchbox")
    .or(page.getByPlaceholder(/Search name/))
    .first()
    .fill(owner.email);
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("1 user")).toBeVisible();

  await confirmClick(page, "Suspend");
  await expect(page.getByRole("cell", { name: "Suspended" })).toBeVisible();
  await ownerPage.goto("/dashboard");
  await expect(ownerPage).toHaveURL(/\/login/);
  await ownerPage.getByLabel("Email").fill(owner.email);
  await ownerPage.getByLabel("Password").fill(PASSWORD);
  await ownerPage.getByRole("button", { name: "Log in" }).click();
  await expect(ownerPage.getByText("Your account is suspended")).toBeVisible();

  await confirmClick(page, "Restore");
  await expect(page.getByRole("cell", { name: "Active" })).toBeVisible();
  await logIn(ownerPage, owner.email);

  await page.goto("/admin/users?q=nobody-has-this-name");
  await expect(page.getByText("No users found")).toBeVisible();
});

test("fits a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/login", "/register"]) {
    await page.goto(path);
    await expectNoSidewaysScroll(page);
  }
  const owner = await newAccount("OWNER", "Omar");
  await logIn(page, owner.email);
  for (const path of ["/dashboard", "/profile"]) {
    await page.goto(path);
    await expectNoSidewaysScroll(page);
  }
});
