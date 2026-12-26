import type { Role } from "@/lib/types";

export const SESSION_COOKIE = "gb_token";

type TokenPayload = { sub: string; roles: Role[]; exp: number };

// Reads the role for redirects only. The API checks the signature on every request.
export function readToken(token: string | undefined) {
  if (!token) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
    ) as TokenPayload;
    return payload.exp * 1000 > Date.now() ? payload : null;
  } catch {
    return null;
  }
}

export function homeFor(role: Role) {
  return role === "ADMIN" ? "/admin" : "/dashboard";
}
