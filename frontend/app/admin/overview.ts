import { api, apiOr } from "@/lib/api";
import { addDays, dayOf, today, weekStart } from "@/lib/format";
import type { Page, Post, User } from "@/lib/types";

const WEEKS = 6;
const PAGE_SIZE = 50;

const NO_POSTS: Page<Post> = { items: [], meta: { page: 1, limit: 0, total: 0, totalPages: 0 } };

const countOf = async (path: string) => (await apiOr<Page<Post>>(NO_POSTS, path)).meta.total;

// Posts come newest first, so stop at the first page that reaches the oldest week.
async function postsSince(date: string) {
  const posts: Post[] = [];
  for (let page = 1; ; page++) {
    const { items, meta } = await apiOr(NO_POSTS, `/admin/posts?limit=${PAGE_SIZE}&page=${page}`);
    posts.push(...items);
    const oldest = items.at(-1);
    if (page >= meta.totalPages || !oldest || dayOf(oldest.createdAt) < date) break;
  }
  return posts;
}

function countPerWeek(posts: Post[], firstWeek: string) {
  return Array.from({ length: WEEKS }, (_, index) => {
    const start = addDays(firstWeek, index * 7);
    const end = addDays(start, 7);
    const inWeek = posts.filter((post) => {
      const day = dayOf(post.createdAt);
      return day >= start && day < end;
    });
    const offers = inWeek.filter((post) => post.postType === "OFFER").length;
    return { start, offers, requests: inWeek.length - offers };
  });
}

export async function getOverview() {
  const firstWeek = addDays(weekStart(today()), -7 * (WEEKS - 1));

  const [users, suspended, offers, requests, hidden, open, booked, onRent, posts] =
    await Promise.all([
      api<Page<User>>("/admin/users?limit=5"),
      countOf("/admin/users?limit=1&status=SUSPENDED"),
      countOf("/admin/posts?limit=1&status=ACTIVE&type=OFFER"),
      countOf("/admin/posts?limit=1&status=ACTIVE&type=REQUEST"),
      countOf("/admin/posts?limit=1&status=HIDDEN"),
      countOf("/posts?limit=1&rentStatus=OPEN"),
      countOf("/posts?limit=1&rentStatus=BOOKED"),
      countOf("/posts?limit=1&rentStatus=ON_RENT"),
      postsSince(firstWeek),
    ]);

  return {
    cards: [
      { label: "On rent now", value: onRent, note: `${booked} more booked` },
      { label: "Users", value: users.meta.total, note: `${suspended} suspended` },
      {
        label: "Live posts",
        value: offers + requests,
        note: `${offers} offers · ${requests} requests`,
      },
      { label: "Hidden posts", value: hidden, note: "Hidden by an admin" },
    ],
    weeks: countPerWeek(posts, firstWeek),
    rentStatus: [
      { label: "Open", count: open, colour: "bg-emerald-400" },
      { label: "Booked", count: booked, colour: "bg-amber-400" },
      { label: "On rent", count: onRent, colour: "bg-brand" },
    ],
    newestUsers: users.items,
  };
}
