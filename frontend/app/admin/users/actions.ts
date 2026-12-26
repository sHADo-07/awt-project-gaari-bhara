"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { toFormError, type FormResult } from "@/lib/form-result";
import type { User } from "@/lib/types";

export async function suspendUser(id: string): Promise<FormResult> {
  return changeStatus(id, "suspend", "suspended");
}

export async function restoreUser(id: string): Promise<FormResult> {
  return changeStatus(id, "restore", "restored");
}

async function changeStatus(id: string, action: "suspend" | "restore", done: string) {
  try {
    const user = await api<User>(`/admin/users/${id}/${action}`, { method: "PATCH" });
    revalidatePath("/admin/users");
    return { ok: true as const, message: `${user.fullName} is ${done}` };
  } catch (error) {
    return toFormError(error);
  }
}
