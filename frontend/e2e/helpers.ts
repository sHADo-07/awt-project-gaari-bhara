import { expect, type Browser, type Page } from "@playwright/test";

const API = process.env.API_URL ?? "http://localhost:5000";
export const PASSWORD = "Demo@12345";
export const ADMIN = "admin@gaaribhara.test";

export type Account = { id: string; name: string; email: string; phone: string; token: string };
type Method = "GET" | "POST" | "PATCH";

/** Calls the backend directly, to prepare data for a test. */
export async function callApi<T>(path: string, token?: string, body?: object, method?: Method) {
  const response = await fetch(API + path, {
    method: method ?? (body ? "POST" : "GET"),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`${path}: ${response.status} ${JSON.stringify(data.message)}`);
  return data as T;
}

let count = 0;

/** Letters and digits that no other test uses. */
export function unique() {
  count += 1;
  return `${Date.now()}`.slice(-7) + `${count}`.padStart(2, "0");
}

const toLetters = (digits: string) =>
  [...digits].map((digit) => "abcdefghij"[Number(digit)]).join("");

export async function newAccount(role: "OWNER" | "RENTER", firstName: string): Promise<Account> {
  const id = unique();
  const account = {
    fullName: `${firstName} ${toLetters(id)}`,
    email: `${firstName.toLowerCase()}${id}@example.com`,
    phone: `01${role === "OWNER" ? 8 : 9}${id.slice(-8)}`,
    password: PASSWORD,
    role,
  };
  const user = await callApi<{ id: string }>("/auth/register", undefined, account);
  const { accessToken } = await callApi<{ accessToken: string }>("/auth/login", undefined, {
    email: account.email,
    password: PASSWORD,
  });
  return { ...account, id: user.id, name: account.fullName, token: accessToken };
}

export function dayFromToday(days: number) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  return new Date(Date.parse(today) + days * 86_400_000).toISOString().slice(0, 10);
}

export async function newPost(author: Account, type: "OFFER" | "REQUEST", more: object = {}) {
  const title = `${type === "OFFER" ? "Test car" : "Need a car"} ${toLetters(unique())}`;
  const post = await callApi<{ id: string }>("/posts", author.token, {
    postType: type,
    title,
    body: "Made by a test.",
    categoryId: 1,
    districtId: 1,
    pricePerDay: 450000,
    ...more,
  });
  return { id: post.id, title };
}

export async function logIn(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
}

/** A second person in a browser of their own. */
export async function openAs(browser: Browser, email: string) {
  const context = await browser.newContext({ baseURL: "http://localhost:3000" });
  const page = await context.newPage();
  await logIn(page, email);
  return page;
}

/** Clicks a button, then the same button in the "are you sure" window. */
export async function confirmClick(page: Page, name: string) {
  await page.getByRole("button", { name, exact: true }).first().click();
  await page.getByRole("dialog").getByRole("button", { name, exact: true }).click();
}

export async function expectNoSidewaysScroll(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra, page.url()).toBeLessThanOrEqual(0);
}
