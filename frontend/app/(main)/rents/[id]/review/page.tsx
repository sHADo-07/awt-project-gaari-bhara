import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormBanner } from "@/components/form-banner";
import { RatingSummary } from "@/components/review/rating-summary";
import { ReviewForm } from "@/components/review/review-form";
import { ReviewList } from "@/components/review/review-list";
import { getRating } from "@/components/review/reviews";
import { api, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { otherSide } from "@/lib/rent";
import type { Rent } from "@/lib/types";

export const metadata: Metadata = { title: "Review" };

async function getRent(id: string) {
  try {
    return await api<Rent>(`/rents/${id}`);
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) notFound();
    throw error;
  }
}

export default async function ReviewPage({ params }: PageProps<"/rents/[id]/review">) {
  const { id } = await params;
  const user = await requireUser();
  const rent = await getRent(id);
  const person = otherSide(rent, user.id);
  const rating = await getRating(person.id);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 lg:pb-16">
      <Link href={`/rents/${id}`} className="text-sm font-semibold text-ocean">
        ← Back to the rent
      </Link>
      <h1 className="mb-6 mt-3 font-display text-4xl font-bold">Review {person.fullName}</h1>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[320px_minmax(0,1fr)]">
        <RatingSummary rating={rating} />
        <div className="flex min-w-0 flex-col gap-6">
          {rent.status !== "ENDED" && (
            <FormBanner tone="info">You can write a review after the rent has ended.</FormBanner>
          )}
          {rent.status === "ENDED" && rent.reviewed_by_me && (
            <FormBanner tone="info">You reviewed this rent. Thank you.</FormBanner>
          )}
          {rent.status === "ENDED" && !rent.reviewed_by_me && <ReviewForm rentId={rent.id} />}
          <ReviewList person={person} />
        </div>
      </div>
    </main>
  );
}
