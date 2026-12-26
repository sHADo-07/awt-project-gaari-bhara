import { Stars } from "@/components/ui/stars";
import { plural } from "@/lib/format";
import type { AverageRating } from "@/lib/types";

export function RatingSummary({ rating }: { rating: AverageRating }) {
  const { averageRating, reviewCount, ratingCounts } = rating;

  return (
    <aside className="flex flex-col gap-4 rounded-3xl bg-navy p-7 text-white">
      <p className="flex items-baseline gap-2.5">
        <b className="font-display text-6xl leading-none">
          {reviewCount ? averageRating.toFixed(1) : "New"}
        </b>
        {reviewCount > 0 && <span className="text-slate-300">out of 5</span>}
      </p>
      <Stars rating={averageRating} className="text-[22px]" />
      <p className="text-sm text-slate-300">{plural(reviewCount, "review")} from finished rents</p>
      <ul className="flex flex-col gap-2 text-[13px]">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = ratingCounts[star - 1] ?? 0;
          return (
            <li key={star} className="flex items-center gap-2.5">
              <span className="w-5">{star}★</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                <span
                  className="block h-full rounded-full bg-brand"
                  style={{ width: `${(count / Math.max(1, reviewCount)) * 100}%` }}
                />
              </span>
              <span className="w-4 text-right text-slate-300">{count}</span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
