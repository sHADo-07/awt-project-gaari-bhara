import type { Metadata } from "next";
import Link from "next/link";
import { RecentChats } from "@/components/chat/recent-chats";
import { buttonStyle } from "@/components/ui/button";
import { apiOr } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { greeting, longToday, plural, today } from "@/lib/format";
import type { AverageRating, Page, Post, Rent } from "@/lib/types";
import { MyRents } from "./my-rents";
import { StatCards } from "./stat-cards";
import { WaitingRequests } from "./waiting-requests";
import { WeekBoard } from "./week-board";

export const metadata: Metadata = { title: "Dashboard" };

const NO_POSTS: Page<Post> = { items: [], meta: { page: 1, limit: 1, total: 0, totalPages: 0 } };
const NO_RATING: AverageRating = { averageRating: 0, reviewCount: 0, ratingCounts: [] };

export default async function DashboardPage() {
  const user = await requireUser();
  const [rents, activePosts, rating] = await Promise.all([
    apiOr<Rent[]>([], "/rents/my"),
    apiOr(NO_POSTS, "/posts/mine?status=ACTIVE&limit=1"),
    apiOr(NO_RATING, `/reviews/subject/${user.id}/average`),
  ]);

  const waiting = rents.filter(({ actions }) => actions.includes("confirm"));
  const onRoad = rents.filter(({ status }) => status === "ONGOING");
  const done = rents.filter(({ status }) => status === "ENDED");
  const thisWeek = rents.filter(({ status }) => status === "CONFIRMED" || status === "ONGOING");

  const stats = [
    { label: "Active posts", value: activePosts.meta.total, note: "In the feed now" },
    { label: "Open requests", value: waiting.length, note: "Waiting for your answer" },
    { label: "Rents done", value: done.length, note: "Finished rents" },
    {
      label: "Your rating",
      value: rating.reviewCount ? rating.averageRating.toFixed(1) : "New",
      note: plural(rating.reviewCount, "review"),
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8 lg:pb-16">
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[1.7fr_1fr]">
        <div className="flex flex-col justify-between gap-6 rounded-[28px] bg-brand p-6 sm:p-8">
          <div>
            <p className="text-sm font-semibold">{longToday()}</p>
            <h1 className="mt-1.5 font-display text-4xl font-bold leading-tight lg:text-[44px]">
              {greeting()}, {user.fullName.split(" ")[0]}.
            </h1>
            <p className="mt-2.5 max-w-md">
              You have <b>{plural(waiting.length, "rent request")}</b> waiting and{" "}
              <b>{plural(onRoad.length, "vehicle")}</b> on the road today.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/posts/new" className={buttonStyle("dark", "sm")}>
              + New post
            </Link>
            <Link href="/my-posts" className={buttonStyle("outline", "sm")}>
              Manage posts
            </Link>
          </div>
        </div>

        <StatCards stats={stats} />
      </section>

      <WeekBoard rents={thisWeek} today={today()} userId={user.id} />

      <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <WaitingRequests rents={waiting} userId={user.id} />

        <RecentChats />
      </section>

      <MyRents rents={rents} userId={user.id} />
    </main>
  );
}
