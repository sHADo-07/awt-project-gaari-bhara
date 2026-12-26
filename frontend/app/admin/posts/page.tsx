import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonStyle } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/states";
import { api } from "@/lib/api";
import { taka } from "@/lib/format";
import { readPage, readParam, withQuery } from "@/lib/query";
import type { Page, Post } from "@/lib/types";
import { unhidePost } from "./actions";
import { HideButton } from "./hide-button";

export const metadata: Metadata = { title: "Posts" };

const PAGE_SIZE = 10;

const FILTERS = [
  { label: "All", status: undefined },
  { label: "Active", status: "ACTIVE" },
  { label: "Closed", status: "CLOSED" },
  { label: "Hidden", status: "HIDDEN" },
];

export default async function AdminPostsPage({ searchParams }: PageProps<"/admin/posts">) {
  const params = await searchParams;
  const filter = FILTERS.find(({ status }) => status === readParam(params, "status")) ?? FILTERS[0];
  const q = readParam(params, "q")?.slice(0, 100);
  const page = readPage(params);

  const [posts, ...counts] = await Promise.all([
    api<Page<Post>>(
      withQuery("/admin/posts", { status: filter.status, q, page, limit: PAGE_SIZE }),
    ),
    ...FILTERS.map(({ status }) =>
      api<Page<Post>>(withQuery("/admin/posts", { status, q, limit: 1 })),
    ),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-8 sm:px-8 lg:pb-16">
      <div>
        <h1 className="font-display text-4xl font-bold">Posts</h1>
        <p className="mt-1.5 text-[15px] text-muted">
          Hide a post to take it out of the feed. Unhide puts it back in the status it had before.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Form
          key={`${filter.status}-${q}`}
          action="/admin/posts"
          role="search"
          className="flex min-w-64 flex-1 gap-2.5"
        >
          {filter.status && <input type="hidden" name="status" value={filter.status} />}
          <input
            name="q"
            defaultValue={q}
            maxLength={100}
            aria-label="Search posts"
            placeholder="Search by title or author"
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm"
          />
          <button className={buttonStyle("dark", "sm")}>Search</button>
        </Form>
        <nav aria-label="Filter posts" className="flex flex-wrap gap-2">
          {FILTERS.map((item, index) => (
            <Link
              key={item.label}
              href={withQuery("/admin/posts", { status: item.status, q })}
              aria-current={item === filter ? "true" : undefined}
              className={`flex min-h-11 items-center rounded-full border px-4 text-sm ${
                item === filter
                  ? "border-navy bg-navy font-semibold text-white"
                  : "border-line bg-white hover:bg-mist"
              }`}
            >
              {item.label} {counts[index].meta.total}
            </Link>
          ))}
        </nav>
      </div>

      {posts.items.length === 0 ? (
        <EmptyState title="No posts found" text="Try another word, or choose another filter.">
          <Link href="/admin/posts" className="mt-1 text-sm font-semibold text-ocean underline">
            Show all posts
          </Link>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-[20px] border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line bg-slate-50 text-xs text-muted">
              <tr>
                {["Post", "Author", "Type", "Status"].map((heading) => (
                  <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {posts.items.map((post) => {
                const isHidden = post.status === "HIDDEN";
                return (
                  <tr key={post.id} className={isHidden ? "bg-red-50" : undefined}>
                    <th scope="row" className="px-4 py-3">
                      {isHidden ? (
                        <span className="font-bold">{post.title}</span>
                      ) : (
                        <Link
                          href={`/posts/${post.id}`}
                          className="wrap-anywhere font-bold hover:underline"
                        >
                          {post.title}
                        </Link>
                      )}
                      <span
                        className={`block text-xs font-normal ${isHidden ? "text-red-800" : "text-muted"}`}
                      >
                        {isHidden
                          ? `Hidden: ${post.hiddenReason ?? "no reason given"}`
                          : `${post.district.name} · ${taka(post.pricePerDay)}`}
                      </span>
                    </th>
                    <td className="px-4">{post.author.fullName}</td>
                    <td className="px-4">
                      <Badge status={post.postType} />
                    </td>
                    <td className="px-4">
                      <Badge status={post.status} />
                    </td>
                    <td className="px-4 text-right">
                      {isHidden ? (
                        <ConfirmButton
                          label="Unhide"
                          variant="dark"
                          title="Unhide this post?"
                          text="It goes back to the status it had before."
                          action={unhidePost.bind(null, post.id)}
                        />
                      ) : (
                        <HideButton post={{ id: post.id, title: post.title }} />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        meta={posts.meta}
        word="post"
        linkTo={(number) => withQuery("/admin/posts", { status: filter.status, q, page: number })}
      />
    </main>
  );
}
