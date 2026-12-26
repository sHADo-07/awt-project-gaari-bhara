import { Avatar } from "@/components/ui/avatar";
import { Stars } from "@/components/ui/stars";
import { fullDate } from "@/lib/format";
import type { Review } from "@/lib/types";

type Props = { review: Review; children?: React.ReactNode };

export function ReviewCard({ review, children }: Props) {
  return (
    <article className="flex gap-4 rounded-[20px] border border-line bg-white px-5.5 py-5">
      <Avatar name={review.author.fullName} />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <p className="flex flex-wrap items-baseline gap-x-2.5">
          <b>{review.author.fullName}</b>
          <Stars rating={review.rating} />
          <span className="text-[13px] text-muted">
            {review.post && `${review.post.title} · `}
            {fullDate(review.created_at)}
          </span>
        </p>
        <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-slate-700">
          {review.comment}
        </p>
        {children}
      </div>
    </article>
  );
}
