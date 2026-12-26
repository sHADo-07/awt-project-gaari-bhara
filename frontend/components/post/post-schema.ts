import { z } from "zod";
import { today } from "@/lib/format";
import type { PostDetail } from "@/lib/types";

const THIS_YEAR = new Date().getFullYear();

const optionalText = (max: number) => z.string().trim().max(max, `Use ${max} characters at most`);

const optionalNumber = (min: number, max: number, message: string) =>
  z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" || (/^\d+$/.test(value) && Number(value) >= min && Number(value) <= max),
      message,
    );

export const postSchema = z
  .object({
    title: z.string().trim().min(1, "Write a title").max(120, "Use 120 characters at most"),
    body: z.string().trim().min(1, "Write a description").max(5000, "Use 5000 characters at most"),
    categoryId: z.string().min(1, "Choose a category"),
    districtId: z.string().min(1, "Choose a district"),
    areaNote: optionalText(120),
    make: optionalText(60),
    model: optionalText(60),
    year: optionalNumber(1950, THIS_YEAR + 1, `Use a year from 1950 to ${THIS_YEAR + 1}`),
    seats: optionalNumber(1, 60, "Use a number from 1 to 60"),
    transmission: z.enum(["", "AUTOMATIC", "MANUAL"]),
    fuel: z.enum(["", "PETROL", "OCTANE", "DIESEL", "CNG", "HYBRID", "ELECTRIC"]),
    withDriver: z.boolean(),
    pricePerDay: optionalNumber(1, 1_000_000, "Use a whole number from 1 to 1000000"),
    dateFrom: z.string(),
    dateTo: z.string(),
  })
  .refine(({ dateFrom, dateTo }) => !dateFrom || !dateTo || dateTo >= dateFrom, {
    path: ["dateTo"],
    message: "Must be on or after the start date",
  })
  .refine(({ dateTo }) => !dateTo || dateTo >= today(), {
    path: ["dateTo"],
    message: "This date has passed",
  });

export type PostValues = z.infer<typeof postSchema>;

export const POST_FIELDS = Object.keys(postSchema.shape);

const text = (value: string | number | null | undefined) => (value ? String(value) : "");

export function toFormValues(post?: PostDetail): PostValues {
  return {
    title: text(post?.title),
    body: text(post?.body),
    categoryId: text(post?.category.id),
    districtId: text(post?.district.id),
    areaNote: text(post?.areaNote),
    make: text(post?.make),
    model: text(post?.model),
    year: text(post?.year),
    seats: text(post?.seats),
    transmission: post?.transmission ?? "",
    fuel: post?.fuel ?? "",
    withDriver: post?.withDriver ?? false,
    pricePerDay: post?.pricePerDay ? String(Math.round(post.pricePerDay / 100)) : "",
    dateFrom: text(post?.dateFrom),
    dateTo: text(post?.dateTo),
  };
}

// An empty field is sent as null, so it is cleared in the database.
export function toApiBody(values: PostValues) {
  const number = (value: string) => (value ? Number(value) : null);
  return {
    title: values.title,
    body: values.body,
    categoryId: Number(values.categoryId),
    districtId: Number(values.districtId),
    areaNote: values.areaNote || null,
    make: values.make || null,
    model: values.model || null,
    year: number(values.year),
    seats: number(values.seats),
    transmission: values.transmission || null,
    fuel: values.fuel || null,
    withDriver: values.withDriver,
    pricePerDay: values.pricePerDay ? Number(values.pricePerDay) * 100 : null,
    dateFrom: values.dateFrom || null,
    dateTo: values.dateTo || null,
  };
}
