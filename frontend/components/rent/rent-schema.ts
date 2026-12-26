import { z } from "zod";
import { dateRange, today } from "@/lib/format";
import type { BookedDates, PostDetail } from "@/lib/types";

type Limits = Pick<PostDetail, "postType" | "dateFrom" | "dateTo">;

export function rentSchema(post: Limits, booked: BookedDates[]) {
  const isOffer = post.postType === "OFFER";
  const first = isOffer && post.dateFrom && post.dateFrom > today() ? post.dateFrom : today();
  const last = isOffer ? post.dateTo : null;

  return z
    .object({
      startDate: z.string().min(1, "Choose the first day"),
      endDate: z.string().min(1, "Choose the last day"),
      price: z
        .string()
        .trim()
        .refine(
          (value) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 1_000_000,
          "Use a whole number from 1 to 1000000",
        ),
    })
    .superRefine(({ startDate, endDate }, context) => {
      const fail = (field: "startDate" | "endDate", message: string) =>
        context.addIssue({ code: "custom", path: [field], message });

      if (startDate < first) {
        return fail(
          "startDate",
          first === today() ? "This date has passed" : `Free from ${dateRange(first, first)}`,
        );
      }
      if (endDate < startDate) return fail("endDate", "Must be on or after the first day");
      if (last && endDate > last) return fail("endDate", `Free until ${dateRange(last, last)}`);

      const clash = booked.find(
        (dates) => dates.start_date <= endDate && dates.end_date >= startDate,
      );
      if (clash) {
        fail("startDate", `Already booked: ${dateRange(clash.start_date, clash.end_date)}`);
      }
    });
}

export type RentValues = z.infer<ReturnType<typeof rentSchema>>;
