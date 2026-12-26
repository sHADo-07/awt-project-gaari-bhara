import type { Metadata } from "next";
import Link from "next/link";
import { closePost } from "@/components/post/actions";
import { place } from "@/components/post/availability";
import { ActiveRentLink } from "@/components/rent/active-rent-link";
import { Badge } from "@/components/ui/badge";
import { buttonStyle } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { EmptyState } from "@/components/ui/states";
import { api } from "@/lib/api";
import { plural, taka } from "@/lib/format";
import type { Page, Post } from "@/lib/types";

export const metadata: Metadata = { title: "My posts" };

const COLUMNS = [
  {
    title: "Active",
    colour: "bg-mist",
    has: (post: Post) => post.status === "ACTIVE" && post.rentStatus === "OPEN",
    emptyTitle: "No active posts",
    emptyText: "Posts here are in the feed and open for rent.",
  },
  {
    title: "Booked / on rent",
    colour: "bg-amber-100",
    has: (post: Post) => post.status === "ACTIVE" && post.rentStatus !== "OPEN",
    emptyTitle: "Nothing booked",
    emptyText: "A post moves here when you confirm a rent.",
  },
  {
    title: "Closed",
    colour: "bg-slate-100",
    has: (post: Post) => post.status === "CLOSED",
    emptyTitle: "No closed posts",
    emptyText: "Close a post when the vehicle is no longer for rent. It leaves the feed.",
  },
  {
    title: "Hidden by admin",
    colour: "bg-red-100",
    has: (post: Post) => post.status === "HIDDEN",
    emptyTitle: "No hidden posts",
    emptyText: "An admin hides posts that break the rules.",
  },
];

// The API gives 50 posts at most in one answer.
async function getAllMyPosts() {
  const posts: Post[] = [];
  for (let page = 1; ; page++) {
    const { items, meta } = await api<Page<Post>>(`/posts/mine?limit=50&page=${page}`);
    posts.push(...items);
    if (page >= meta.totalPages) return posts;
  }
}

function PostActions({ post }: { post: Post }) {
  if (post.status === "HIDDEN") {
    return (
      <p className="rounded-[10px] bg-red-50 px-3 py-2.5 text-[13px] text-red-800">
        <b>Reason:</b> {post.hiddenReason ?? "Not given"}. You cannot edit this post.
      </p>
    );
  }
  if (post.status === "CLOSED") return null;
  if (post.rentStatus !== "OPEN") return <ActiveRentLink postId={post.id} />;

  return (
    <div className="mt-1 flex flex-wrap gap-2 *:flex-1">
      <Link href={`/posts/${post.id}/edit`} className={buttonStyle("outline", "sm")}>
        Edit
      </Link>
      <Link href={`/posts/${post.id}/edit?step=photos`} className={buttonStyle("outline", "sm")}>
        Photos
      </Link>
      <ConfirmButton
        label="Close"
        variant="danger"
        title="Close this post?"
        text="It leaves the feed and nobody can ask for it. You cannot open it again."
        action={closePost.bind(null, post.id)}
      />
    </div>
  );
}

export default async function MyPostsPage() {
  const posts = await getAllMyPosts();

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 lg:pb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold">My posts</h1>
          <p className="mt-1.5 text-[15px] text-muted">
            Each column is a post status. Booked posts unlock when the rent ends.
          </p>
        </div>
        <Link href="/posts/new" className={buttonStyle("primary", "sm")}>
          + New post
        </Link>
      </div>

      <div className="grid items-start gap-4.5 sm:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((column) => {
          const items = posts.filter(column.has);
          return (
            <section
              key={column.title}
              aria-label={column.title}
              className={`flex flex-col gap-3 rounded-[22px] p-3.5 ${column.colour}`}
            >
              <h2 className="mx-1.5 my-1 flex justify-between text-[15px] font-bold">
                {column.title}
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[13px]">
                  {items.length}
                </span>
              </h2>
              {items.length === 0 && (
                <EmptyState title={column.emptyTitle} text={column.emptyText} />
              )}
              {items.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col items-stretch gap-2 rounded-2xl bg-white p-4"
                >
                  <span>
                    <Badge status={post.status === "ACTIVE" ? post.rentStatus : post.status} />
                  </span>
                  {post.status === "HIDDEN" ? (
                    <b>{post.title}</b>
                  ) : (
                    <Link
                      href={`/posts/${post.id}`}
                      className="wrap-anywhere font-bold hover:underline"
                    >
                      {post.title}
                    </Link>
                  )}
                  <p className="text-[13px] text-muted">
                    {taka(post.pricePerDay)}
                    {post.pricePerDay !== null && "/day"} · {place(post)} ·{" "}
                    {plural(post.images.length, "photo")}
                  </p>
                  <PostActions post={post} />
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </main>
  );
}
