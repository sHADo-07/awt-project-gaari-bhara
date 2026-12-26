"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormBanner } from "@/components/form-banner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { countDays, dateRange, plural, taka, today } from "@/lib/format";
import { showFormErrors } from "@/lib/show-form-errors";
import type { BookedDates, PostDetail } from "@/lib/types";
import { startRent } from "./actions";
import { rentSchema, type RentValues } from "./rent-schema";

type Props = { post: PostDetail; booked: BookedDates[] };

export function RentRequestForm({ post, booked }: Props) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RentValues>({
    resolver: zodResolver(rentSchema(post, booked)),
    defaultValues: {
      startDate: "",
      endDate: "",
      price: post.pricePerDay ? String(post.pricePerDay / 100) : "",
    },
  });
  const [startDate, endDate, price] = useWatch({
    control,
    name: ["startDate", "endDate", "price"],
  });
  const days = startDate && endDate >= startDate ? countDays(startDate, endDate) : 0;
  const isOffer = post.postType === "OFFER";

  async function onSubmit(values: RentValues) {
    const result = await startRent(post.id, values);
    if (!result.ok) return showFormErrors(result, setError);
    toast.success(result.message);
    router.push(result.redirectTo ?? "/dashboard");
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
      {errors.root?.message && <FormBanner tone="error">{errors.root.message}</FormBanner>}

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="From"
          type="date"
          min={today()}
          error={errors.startDate?.message}
          {...register("startDate")}
        />
        <Field
          label="To"
          type="date"
          min={startDate || today()}
          error={errors.endDate?.message}
          {...register("endDate")}
        />
      </div>
      <Field
        label="Agreed price per day (Tk)"
        inputMode="numeric"
        error={errors.price?.message}
        {...register("price")}
      />

      {booked.length > 0 && (
        <p className="rounded-xl bg-amber-100 px-3.5 py-3 text-[13px] text-amber-900">
          <b>Already booked:</b>{" "}
          {booked.map((dates) => dateRange(dates.start_date, dates.end_date)).join(", ")}
        </p>
      )}
      {days > 0 && /^\d+$/.test(price) && (
        <p className="flex justify-between text-sm text-muted">
          <span>
            {plural(days, "day")} × {taka(Number(price) * 100)}
          </span>
          <b className="text-navy">{taka(days * Number(price) * 100)}</b>
        </p>
      )}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : isOffer ? "Start a rent" : "Offer my vehicle"}
      </Button>
      <p className="text-center text-[13px] text-muted">
        Phone and email stay hidden until {post.author.fullName} confirms.
      </p>
    </form>
  );
}
