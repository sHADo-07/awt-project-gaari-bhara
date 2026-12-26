"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { toFormError, type FormResult } from "@/lib/form-result";
import { deleteToken } from "@/lib/session";
import type { User } from "@/lib/types";
import type { PasswordValues, ProfileValues } from "@/lib/validation";

export async function updateProfile(values: ProfileValues): Promise<FormResult> {
  try {
    await api<User>("/users/me", {
      method: "PATCH",
      body: { fullName: values.fullName, phone: values.phone },
    });
    revalidatePath("/", "layout");
    return { ok: true, message: "Profile saved" };
  } catch (error) {
    return toFormError(error, ["fullName", "phone"]);
  }
}

export async function changePassword(values: PasswordValues): Promise<FormResult> {
  try {
    await api("/auth/password", {
      method: "PATCH",
      body: { currentPassword: values.currentPassword, newPassword: values.newPassword },
    });
    await deleteToken();
    return { ok: true, message: "Password changed. Please log in again.", redirectTo: "/login" };
  } catch (error) {
    return toFormError(error, ["newPassword"]);
  }
}
