import type { Metadata } from "next";
import Link from "next/link";
import { FormBanner } from "@/components/form-banner";
import { FeaturedPost, PostCard, RequestCard } from "@/components/post/post-card";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/states";
import { api, ApiError } from "@/lib/api";
import { plural } from "@/lib/format";
import { withQuery } from "@/lib/query";
import type { Category, District, Page, Post } from "@/lib/types";
import { FilterChips } from "./filter-chips";
import { readFilters, toApiQuery, type Filters } from "./filters";
import { SearchForm } from "./search-form";

export const metadata: Metadata = { title: "Rent a vehicle in Bangladesh" };

const PAGE_SIZE = 9;
const ASIDE_SIZE = 5;

const FILTER_ERRORS: Record<string, string> = {
  "dateTo must not be before dateFrom": "The last day must be on or after the first day.",
  "minPrice must not be greater than maxPrice": "The lowest price must be below the highest price.",
};

const NOTHING: Page<Post> = { items: [], meta: { page: 1, limit: 1, total: 0, totalPages: 0 } };

async function loadPosts(filters: Filters, page: number) {
  const list = (type: string, limit: number, number: number) =>
    api<Page<Post>>(withQuery("/posts", { ...toApiQuery(filters), type, limit, page: number }));

  const mainType = filters.type === "REQUEST" ? "REQUEST" : "OFFER";
  try {
    const [main, requests] = await Promise.all([
      list(mainType, PAGE_SIZE, page),
      filters.type ? NOTHING : list("REQUEST", ASIDE_SIZE, 1),
    ]);
    return { main, requests, error: undefined };
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) {
      const message = FILTER_ERRORS[error.message] ?? "Please check your filters and search again.";
      return { main: NOTHING, requests: NOTHING, error: message };
    }
    throw error;
  }
}

export default async function FeedPage({ searchParams }: PageProps<"/">) {
  const { filters, page } = readFilters(await searchParams);
  const [categories, districts, { main, requests, error }] = await Promise.all([
    api<Category[]>("/categories", { revalidate: 3600 }),
    api<District[]>("/districts", { revalidate: 3600 }),
    loadPosts(filters, page),
  ]);

  const showsRequests = filters.type === "REQUEST";
  const [first, ...others] = main.items;
  const isFeatured = first && page === 1 && !showsRequests;

  return (
    <>
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-8 lg:pt-14">
          <p className="text-[13px] font-semibold tracking-[0.12em] text-sky-300">
            VEHICLE RENTAL · BANGLADESH
          </p>
          <h1 className="mt-2.5 max-w-3xl font-display text-4xl font-bold leading-[1.05] sm:text-[52px]">
            Find a ride for the days you need it.
          </h1>
          <p className="mb-8 mt-3.5 max-w-xl text-[17px] text-slate-300">
            Owners offer cars, bikes and microbuses. Renters post what they need. You agree the
            price in chat.
          </p>
          <SearchForm filters={filters} districts={districts} />
        </div>
      </section>

      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3.5 sm:px-8">
          <FilterChips filters={filters} categories={categories} />
          <span className="ml-auto text-sm text-muted">
            <b className="text-navy">{plural(main.meta.total + requests.meta.total, "post")}</b> ·
            newest first
          </span>
        </div>
      </div>

      <main
        className={`mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 content-start gap-7 px-4 py-8 sm:px-8 lg:pb-16 ${
          filters.type ? "" : "lg:grid-cols-[minmax(0,1fr)_320px]"
        }`}
      >
        <section className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-bold">
              {showsRequests ? "Renter requests" : "Vehicles offered"}
            </h2>
            <Link href="/posts/new" className="text-sm font-semibold text-ocean">
              {showsRequests ? "Post a request →" : "Offer your vehicle →"}
            </Link>
          </div>

          {error && <FormBanner tone="error">{error}</FormBanner>}
          {!error && main.items.length === 0 && (
            <EmptyState
              title="No posts match your search"
              text="Remove a filter, change the dates, or try a nearby district."
            >
              <Link href="/" className="mt-1 text-sm font-semibold text-ocean underline">
                Clear all filters
              </Link>
            </EmptyState>
          )}

          {isFeatured && <FeaturedPost post={first} />}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {(isFeatured ? others : main.items).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {main.meta.totalPages > 1 && (
            <Pagination
              meta={main.meta}
              word={showsRequests ? "request" : "vehicle"}
              linkTo={(number) => withQuery("/", { ...filters, page: number })}
            />
          )}
        </section>

        {!filters.type && (
          <aside className="flex flex-col gap-3.5">
            <div className="rounded-[20px] bg-violet-100 p-5.5">
              <p className="text-xs font-bold tracking-widest text-violet-800">PEOPLE LOOKING</p>
              <h2 className="mt-1.5 font-display text-[22px] font-bold">Renter requests</h2>
              <p className="mt-1 text-sm text-violet-900">Have one of these? Message them.</p>
            </div>
            {requests.items.map((post) => (
              <RequestCard key={post.id} post={post} />
            ))}
            {requests.meta.total > requests.items.length && (
              <Link
                href={withQuery("/", { ...filters, type: "REQUEST" })}
                className="text-center text-sm font-semibold text-violet-800 underline"
              >
                See all {requests.meta.total} requests
              </Link>
            )}
            <Link
              href="/posts/new"
              className="rounded-[14px] border-2 border-dashed border-violet-400 p-3.5 text-center font-semibold text-violet-800 hover:bg-violet-50"
            >
              + Post a request
            </Link>
          </aside>
        )}
      </main>
    </>
  );
}
