import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.number().int().min(1, "Choose 1 to 5 stars").max(5),
  comment: z
    .string()
    .trim()
    .min(1, "Write a few words about the rent")
    .max(2000, "Use 2000 characters at most"),
});

export type ReviewValues = z.infer<typeof reviewSchema>;
