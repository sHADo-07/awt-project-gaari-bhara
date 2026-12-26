import { plural } from "@/lib/format";
import { getRating } from "./reviews";

export async function RatingLine({ userId }: { userId: string }) {
  const { averageRating, reviewCount } = await getRating(userId);

  return (
    <p className="text-[15px] text-muted">
      {reviewCount === 0 ? (
        "No reviews yet"
      ) : (
        <>
          <span className="text-amber-500">★</span>{" "}
          <b className="text-navy">{averageRating.toFixed(1)}</b> from{" "}
          {plural(reviewCount, "review")}
        </>
      )}
    </p>
  );
}
