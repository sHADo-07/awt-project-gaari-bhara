import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { getToken } from "@/lib/session";
import { homeFor } from "@/lib/token";
import type { Role, User } from "@/lib/types";

export const getCurrentUser = cache(async () => {
  if (!(await getToken())) return null;
  try {
    return await api<User>("/users/me");
  } catch (error) {
    const loggedOut = error instanceof ApiError && [401, 403].includes(error.status);
    if (loggedOut) return null;
    throw error;
  }
});

export async function requireUser(...roles: Role[]) {
  const user = await getCurrentUser();
  if (!user) redirect("/session-expired");
  if (roles.length > 0 && !roles.includes(user.role)) {
    redirect(homeFor(user.role));
  }
  return user;
}
