"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { toFormError, type FormResult } from "@/lib/form-result";

export async function hidePost(id: string, reason: string): Promise<FormResult> {
  try {
    await api(`/admin/posts/${id}/hide`, { method: "PATCH", body: { reason } });
    revalidatePath("/", "layout");
    return { ok: true, message: "Post hidden" };
  } catch (error) {
    return toFormError(error, ["reason"]);
  }
}

export async function unhidePost(id: string): Promise<FormResult> {
  try {
    await api(`/admin/posts/${id}/unhide`, { method: "PATCH" });
    revalidatePath("/", "layout");
    return { ok: true, message: "Post is back" };
  } catch (error) {
    return toFormError(error);
  }
}
