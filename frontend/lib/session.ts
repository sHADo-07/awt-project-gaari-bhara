import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/token";

export async function getToken() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value;
}

export async function saveToken(token: string, maxAge: number) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function deleteToken() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
