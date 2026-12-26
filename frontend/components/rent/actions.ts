"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { toFormError, type FormResult } from "@/lib/form-result";
import type { Rent, RentAction } from "@/lib/types";
import type { RentValues } from "./rent-schema";

export async function startRent(postId: string, values: RentValues): Promise<FormResult> {
  try {
    const rent = await api<Rent>("/rents", {
      method: "POST",
      body: {
        post_id: postId,
        start_date: values.startDate,
        end_date: values.endDate,
        agreed_price: Number(values.price) * 100,
      },
    });
    revalidatePath("/", "layout");
    return { ok: true, message: "Request sent", redirectTo: `/rents/${rent.id}` };
  } catch (error) {
    return toFormError(error);
  }
}

const DONE: Record<RentAction, string> = {
  confirm: "Rent confirmed",
  decline: "Rent declined",
  cancel: "Rent cancelled",
  handover: "Vehicle handed over",
  end: "Rent ended",
};

export async function changeRent(id: string, action: RentAction): Promise<FormResult> {
  try {
    await api<Rent>(`/rents/${id}/${action}`, { method: "POST", body: {} });
    revalidatePath("/", "layout");
    return { ok: true, message: DONE[action] };
  } catch (error) {
    return toFormError(error);
  }
}
