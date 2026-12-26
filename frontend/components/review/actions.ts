"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { toFormError, type FormResult } from "@/lib/form-result";
import type { Review } from "@/lib/types";
import type { ReviewValues } from "./review-schema";

export async function postReview(rentId: string, values: ReviewValues): Promise<FormResult> {
  try {
    await api<Review>("/reviews", {
      method: "POST",
      body: { rent_id: rentId, rating: values.rating, comment: values.comment },
    });
    revalidatePath("/", "layout");
    return { ok: true, message: "Thank you for your review" };
  } catch (error) {
    return toFormError(error, ["rating", "comment"]);
  }
}

export async function hideReview(id: string): Promise<FormResult> {
  try {
    await api<Review>(`/reviews/${id}/hide`, { method: "PATCH", body: { is_hidden: true } });
    revalidatePath("/", "layout");
    return { ok: true, message: "Review hidden" };
  } catch (error) {
    return toFormError(error);
  }
}
