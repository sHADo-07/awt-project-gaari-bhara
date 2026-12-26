import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Photo } from "@/components/ui/photo";
import { capitalize, plural, taka } from "@/lib/format";
import type { Post } from "@/lib/types";
import { availability, place } from "./availability";

function specs(post: Post) {
  return [
    post.category.name,
    post.year,
    post.seats && plural(post.seats, "seat"),
    post.transmission && capitalize(post.transmission),
    post.withDriver && "With driver",
  ]
    .filter(Boolean)
    .join(" · ");
}

function Price({ post, className }: { post: Post; className: string }) {
  return (
    <p>
      <b className={className}>{taka(post.pricePerDay)}</b>
      {post.pricePerDay !== null && <span className="text-[13px] text-muted"> /day</span>}
    </p>
  );
}

export function PostCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/posts/${post.id}`}
      className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-white transition-shadow hover:shadow-lg"
    >
      <Photo src={post.images[0]?.url} alt="" className="h-40" />
      <div className="flex flex-1 flex-col items-start gap-1.5 p-4.5 pt-4">
        <Badge status={post.rentStatus} />
        <h3 className="mt-1 text-[17px] font-bold leading-snug">{post.title}</h3>
        <p className="text-[13px] text-muted">{place(post)}</p>
        <p className="text-[13px] text-muted">{specs(post)}</p>
        <div className="mt-auto flex w-full flex-wrap items-baseline justify-between gap-x-3 pt-2.5">
          <Price post={post} className="text-xl" />
          <span className="text-[13px] text-muted">{availability(post)}</span>
        </div>
      </div>
    </Link>
  );
}

export function FeaturedPost({ post }: { post: Post }) {
  return (
    <Link
      href={`/posts/${post.id}`}
      className="grid overflow-hidden rounded-[20px] border border-line bg-white transition-shadow hover:shadow-lg sm:grid-cols-2"
    >
      <Photo
        src={post.images[0]?.url}
        alt=""
        className="min-h-60"
        sizes="(min-width: 640px) 440px, 100vw"
      />
      <div className="flex flex-col gap-2.5 p-6 sm:p-7">
        <div className="flex gap-2">
          <Badge status="NEWEST" />
          <Badge status={post.rentStatus} />
        </div>
        <h3 className="font-display text-[26px] font-bold leading-tight">{post.title}</h3>
        <p className="text-[15px] text-muted">{place(post)}</p>
        <p className="text-[15px] text-muted">{specs(post)}</p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-1 border-t border-dashed border-slate-300 pt-3.5">
          <Price post={post} className="text-3xl" />
          <span className="text-sm text-muted">{availability(post)}</span>
        </div>
      </div>
    </Link>
  );
}

export function RequestCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/posts/${post.id}`}
      className="flex flex-col items-start gap-1.5 rounded-2xl border border-line bg-white px-4.5 py-4 transition-shadow hover:shadow-lg"
    >
      <Badge status="REQUEST" />
      <b className="text-[15px] leading-snug">{post.title}</b>
      <span className="text-[13px] text-muted">
        {place(post)} · {specs(post)}
      </span>
      <span className="flex w-full justify-between gap-3 text-[13px]">
        <b>
          {taka(post.pricePerDay)}
          {post.pricePerDay !== null && "/day"}
        </b>
        <span className="text-muted">{availability(post)}</span>
      </span>
    </Link>
  );
}
