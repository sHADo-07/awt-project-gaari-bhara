"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormBanner } from "@/components/form-banner";
import { Button, buttonStyle } from "@/components/ui/button";
import { Field, SelectField, TextAreaField } from "@/components/ui/field";
import type { FormResult } from "@/lib/form-result";
import { capitalize } from "@/lib/format";
import { showFormErrors } from "@/lib/show-form-errors";
import type { Category, District, PostDetail, PostType } from "@/lib/types";
import { postSchema, toFormValues, type PostValues } from "./post-schema";
import { PostPreview } from "./post-preview";

type Props = {
  postType: PostType;
  categories: Category[];
  districts: District[];
  post?: PostDetail;
  submitLabel: string;
  action: (values: PostValues) => Promise<FormResult>;
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-[22px] border border-line bg-white p-5 sm:p-6.5">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

export function PostForm({ postType, categories, districts, post, submitLabel, action }: Props) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PostValues>({
    resolver: zodResolver(postSchema),
    defaultValues: toFormValues(post),
  });
  const values = useWatch({ control }) as PostValues;
  const isOffer = postType === "OFFER";
  const nameOf = (list: (Category | District)[], id: string) =>
    list.find((item) => String(item.id) === id)?.name;

  async function onSubmit(input: PostValues) {
    const result = await action(input);
    if (!result.ok) return showFormErrors(result, setError);
    toast.success(result.message);
    router.push(result.redirectTo ?? "/my-posts");
  }

  return (
    <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex min-w-0 flex-col gap-5">
        {errors.root?.message && <FormBanner tone="error">{errors.root.message}</FormBanner>}

        <Section title="The basics">
          <Field
            label="Title"
            placeholder={
              isOffer ? "Toyota Axio, clean and AC ready" : "Need a car for my wedding day"
            }
            hint={`${values.title.length} / 120 characters`}
            error={errors.title?.message}
            {...register("title")}
          />
          <TextAreaField label="Description" error={errors.body?.message} {...register("body")} />
          <div className="grid gap-3.5 sm:grid-cols-3">
            <SelectField
              label="Category"
              error={errors.categoryId?.message}
              {...register("categoryId")}
            >
              <option value="">Choose…</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </SelectField>
            <SelectField
              label="District"
              error={errors.districtId?.message}
              {...register("districtId")}
            >
              <option value="">Choose…</option>
              {districts.map((district) => (
                <option key={district.id} value={district.id}>
                  {district.name}
                </option>
              ))}
            </SelectField>
            <Field
              label="Area (optional)"
              placeholder="GEC Circle"
              error={errors.areaNote?.message}
              {...register("areaNote")}
            />
          </div>
        </Section>

        <Section title={isOffer ? "The vehicle" : "The vehicle you want"}>
          <p className="-mt-2 text-sm text-muted">All of these are optional.</p>
          <div className="grid gap-3.5 sm:grid-cols-3">
            <Field
              label="Make"
              placeholder="Toyota"
              error={errors.make?.message}
              {...register("make")}
            />
            <Field
              label="Model"
              placeholder="Axio"
              error={errors.model?.message}
              {...register("model")}
            />
            <Field
              label="Year"
              inputMode="numeric"
              placeholder="2016"
              error={errors.year?.message}
              {...register("year")}
            />
            <Field
              label="Seats"
              inputMode="numeric"
              placeholder="5"
              error={errors.seats?.message}
              {...register("seats")}
            />
            <SelectField label="Transmission" {...register("transmission")}>
              <option value="">Any</option>
              <option value="AUTOMATIC">Automatic</option>
              <option value="MANUAL">Manual</option>
            </SelectField>
            <SelectField label="Fuel" {...register("fuel")}>
              <option value="">Any</option>
              {["PETROL", "OCTANE", "DIESEL", "CNG", "HYBRID", "ELECTRIC"].map((fuel) => (
                <option key={fuel} value={fuel}>
                  {fuel === "CNG" ? fuel : capitalize(fuel)}
                </option>
              ))}
            </SelectField>
          </div>
          <label className="flex w-fit items-center gap-2.5 text-sm">
            <input type="checkbox" className="size-4.5 accent-ocean" {...register("withDriver")} />
            {isOffer ? "Driver included" : "I need a driver"}
          </label>
        </Section>

        <Section title="Price and dates">
          <div className="grid gap-3.5 sm:grid-cols-3">
            <Field
              label={isOffer ? "Price per day (Tk)" : "Budget per day (Tk)"}
              inputMode="numeric"
              placeholder="4500"
              hint="Leave empty to agree in chat"
              error={errors.pricePerDay?.message}
              {...register("pricePerDay")}
            />
            <Field
              label={isOffer ? "Available from" : "Needed from"}
              type="date"
              error={errors.dateFrom?.message}
              {...register("dateFrom")}
            />
            <Field
              label={isOffer ? "Available to" : "Needed to"}
              type="date"
              error={errors.dateTo?.message}
              {...register("dateTo")}
            />
          </div>
        </Section>

        <div className="flex justify-end gap-3">
          <Link href="/my-posts" className={buttonStyle("outline")}>
            Cancel
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : submitLabel}
          </Button>
        </div>
      </form>

      <PostPreview
        postType={postType}
        values={values}
        category={nameOf(categories, values.categoryId)}
        district={nameOf(districts, values.districtId)}
        photo={post?.images[0]?.url}
      />
    </div>
  );
}
