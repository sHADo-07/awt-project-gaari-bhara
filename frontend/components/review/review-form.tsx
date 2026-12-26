"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormBanner } from "@/components/form-banner";
import { Button } from "@/components/ui/button";
import { TextAreaField } from "@/components/ui/field";
import { showFormErrors } from "@/lib/show-form-errors";
import { postReview } from "./actions";
import { reviewSchema, type ReviewValues } from "./review-schema";

const WORDS = ["", "Bad", "Not good", "Okay", "Good", "Very good"];

export function ReviewForm({ rentId }: { rentId: string }) {
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, comment: "" },
  });

  async function onSubmit(values: ReviewValues) {
    const result = await postReview(rentId, values);
    if (!result.ok) return showFormErrors(result, setError);
    toast.success(result.message);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4 rounded-3xl border-2 border-brand bg-white p-6"
    >
      <h2 className="font-display text-xl font-bold">Your rent ended. How was it?</h2>
      {errors.root?.message && <FormBanner tone="error">{errors.root.message}</FormBanner>}

      <Controller
        control={control}
        name="rating"
        render={({ field }) => (
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">
              Rating {field.value > 0 && <span className="text-muted">· {WORDS[field.value]}</span>}
            </legend>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <label
                  key={star}
                  className={`flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-2xl has-focus-visible:outline-3 has-focus-visible:outline-ocean ${
                    star <= field.value
                      ? "bg-amber-100 text-amber-600"
                      : "bg-slate-100 text-slate-400 hover:bg-amber-50"
                  }`}
                >
                  <input
                    ref={star === 1 ? field.ref : undefined}
                    type="radio"
                    name="rating"
                    aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                    checked={field.value === star}
                    onChange={() => field.onChange(star)}
                    className="sr-only"
                  />
                  <span aria-hidden="true">★</span>
                </label>
              ))}
            </div>
            {errors.rating && (
              <p className="mt-1.5 text-[13px] text-red-700">{errors.rating.message}</p>
            )}
          </fieldset>
        )}
      />
      <TextAreaField
        label="Comment"
        rows={3}
        placeholder="Was the vehicle clean? Was everything on time?"
        error={errors.comment?.message}
        {...register("comment")}
      />
      <Button type="submit" className="self-end" disabled={isSubmitting}>
        {isSubmitting ? "Posting…" : "Post review"}
      </Button>
    </form>
  );
}
