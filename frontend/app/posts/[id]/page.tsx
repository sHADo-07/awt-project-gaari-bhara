import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ChatButton } from "@/components/chat/chat-button";
import { availability, place } from "@/components/post/availability";
import { RentForm } from "@/components/rent/rent-form";
import { RatingLine } from "@/components/review/rating-line";
import { ReviewList } from "@/components/review/review-list";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonStyle } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { capitalize, plural, taka, timeAgo } from "@/lib/format";
import type { PostDetail } from "@/lib/types";
import { Gallery } from "./gallery";

const getPost = cache(async (id: string) => {
  try {
    return await api<PostDetail>(`/posts/${id}`);
  } catch (error) {
    if (error instanceof ApiError && [400, 404].includes(error.status)) notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: PageProps<"/posts/[id]">): Promise<Metadata> {
  const post = await getPost((await params).id);
  return { title: post.title };
}

function specsOf(post: PostDetail) {
  const rows = [
    ["Category", post.category.name],
    ["Vehicle", [post.make, post.model].filter(Boolean).join(" ")],
    ["Year", post.year],
    ["Seats", post.seats && plural(post.seats, "seat")],
    ["Transmission", post.transmission && capitalize(post.transmission)],
    ["Fuel", post.fuel && (post.fuel === "CNG" ? "CNG" : capitalize(post.fuel))],
    [post.postType === "OFFER" ? "Available" : "Needed", availability(post)],
    ["Driver", post.withDriver ? "Included" : "Not included"],
  ] as const;
  return rows.filter(([, value]) => value);
}

export default async function PostDetailPage({ params }: PageProps<"/posts/[id]">) {
  const { id } = await params;
  const [post, user] = await Promise.all([getPost(id), getCurrentUser()]);

  const isOffer = post.postType === "OFFER";
  const isMine = user?.id === post.author.id;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-8 lg:pb-16">
      <Link href="/" className="text-sm font-semibold text-ocean">
        ← Back to feed
      </Link>

      <div className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2.5 flex gap-2">
            <Badge status={post.postType} />
            <Badge status={post.status === "ACTIVE" ? post.rentStatus : post.status} />
          </div>
          <h1 className="font-display text-4xl font-bold leading-[1.1]">{post.title}</h1>
          <p className="mt-2 text-muted">
            {place(post)} · posted {timeAgo(post.createdAt)}
          </p>
        </div>
        <RatingLine userId={post.author.id} />
      </div>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Gallery images={post.images} title={post.title} />

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {specsOf(post).map(([label, value]) => (
              <div key={label} className="rounded-[14px] border border-line bg-white px-4 py-3.5">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="text-[15px] font-bold">{value}</dd>
              </div>
            ))}
          </dl>

          <section className="rounded-[20px] border border-line bg-white p-6">
            <h2 className="mb-2 font-display text-xl font-bold">
              {isOffer ? "About this vehicle" : "About this request"}
            </h2>
            <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-slate-700">
              {post.body}
            </p>
          </section>

          <ReviewList person={post.author} />
        </div>

        <aside className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-3xl bg-white shadow-[0_16px_40px_rgba(11,27,58,0.10)]">
            <div className="bg-navy p-6 text-white">
              <p className="text-[13px] font-semibold text-sky-300">
                {isOffer ? "ASKING PRICE" : "BUDGET"}
              </p>
              <p className="mt-1">
                <b className="font-display text-4xl">{taka(post.pricePerDay)}</b>
                {post.pricePerDay !== null && <span className="text-slate-300"> /day</span>}
              </p>
              <p className="mt-1 text-[13px] text-slate-300">You agree the final price in chat.</p>
            </div>

            <div className="flex flex-col gap-3 p-6">
              {isMine ? (
                <>
                  <p className="text-sm text-muted">This is your post.</p>
                  <Link href={`/posts/${post.id}/edit`} className={buttonStyle("dark")}>
                    Edit post
                  </Link>
                </>
              ) : (
                <>
                  <RentForm post={post} user={user} />
                  <ChatButton post={post} user={user} />
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-[20px] border border-line bg-white px-5 py-4.5">
            <Avatar name={post.author.fullName} />
            <p className="flex-1">
              <b className="block">{post.author.fullName}</b>
              <span className="text-[13px] text-muted">{capitalize(post.author.role)}</span>
            </p>
            <a href="#reviews" className="text-sm font-semibold text-ocean">
              Reviews
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}
