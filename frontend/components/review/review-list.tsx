import { ConfirmButton } from "@/components/ui/confirm-button";
import { EmptyState } from "@/components/ui/states";
import { getCurrentUser } from "@/lib/auth";
import type { Person } from "@/lib/types";
import { hideReview } from "./actions";
import { ReviewCard } from "./review-card";
import { getReviews } from "./reviews";

/** All reviews a person got. An admin also gets a hide button. */
export async function ReviewList({ person }: { person: Person }) {
  const [reviews, user] = await Promise.all([getReviews(person.id), getCurrentUser()]);

  return (
    <section id="reviews" className="flex scroll-mt-6 flex-col gap-4">
      <h2 className="font-display text-xl font-bold">Reviews for {person.fullName}</h2>
      {reviews.length === 0 && (
        <EmptyState
          title="No reviews yet"
          text="Reviews are written by people who finished a rent."
        />
      )}
      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review}>
          {user?.role === "ADMIN" && (
            <ConfirmButton
              label="Hide review"
              variant="danger"
              title="Hide this review?"
              text="Nobody can read it any more, and it no longer counts in the rating."
              action={hideReview.bind(null, review.id)}
            />
          )}
        </ReviewCard>
      ))}
    </section>
  );
}
