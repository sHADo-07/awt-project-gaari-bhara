import "server-only";
import { cache } from "react";
import { api } from "@/lib/api";
import type { AverageRating, Review } from "@/lib/types";

export const getRating = cache((userId: string) =>
  api<AverageRating>(`/reviews/subject/${userId}/average`),
);

export const getReviews = cache((userId: string) => api<Review[]>(`/reviews/subject/${userId}`));
