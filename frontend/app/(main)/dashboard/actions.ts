"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { toFormError, type FormResult } from "@/lib/form-result";

export async function confirmRent(id: string): Promise<FormResult> {
  return answerRent(id, "confirm", "Rent confirmed");
}

export async function declineRent(id: string): Promise<FormResult> {
  return answerRent(id, "decline", "Rent declined");
}

async function answerRent(id: string, answer: "confirm" | "decline", message: string) {
  try {
    await api(`/rents/${id}/${answer}`, { method: "POST", body: {} });
    revalidatePath("/dashboard");
    revalidatePath(`/rents/${id}`);
    return { ok: true as const, message };
  } catch (error) {
    return toFormError(error);
  }
}
