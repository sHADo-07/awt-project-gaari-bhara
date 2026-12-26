import type { Metadata } from "next";
import Link from "next/link";
import { RecentChats } from "@/components/chat/recent-chats";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonStyle } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { EmptyState } from "@/components/ui/states";
import { apiOr } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { dateRange, greeting, longToday, plural, taka, today } from "@/lib/format";
import { otherSide } from "@/lib/rent";
import type { AverageRating, Page, Post, Rent } from "@/lib/types";
import { confirmRent, declineRent } from "./actions";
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

        <dl className="grid grid-cols-2 gap-3.5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4.5"
            >
              <dt className="text-[13px] text-muted">{stat.label}</dt>
              <dd className="font-display text-[34px] font-bold leading-none">{stat.value}</dd>
              <dd className="text-xs font-semibold text-ocean">{stat.note}</dd>
            </div>
          ))}
        </dl>
      </section>

      <WeekBoard rents={thisWeek} today={today()} userId={user.id} />

      <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-3.5 rounded-3xl border border-line bg-white p-5 sm:p-6">
          <h2 className="font-display text-[22px] font-bold">Needs your answer</h2>
          {waiting.length === 0 && (
            <EmptyState
              title="No requests waiting"
              text="When someone asks to rent on your post, you can confirm or decline it here."
            />
          )}
          {waiting.map((rent) => (
            <article
              key={rent.id}
              className="flex flex-wrap items-center gap-3.5 rounded-2xl bg-slate-50 p-4"
            >
              <Avatar name={otherSide(rent, user.id).fullName} />
              <div className="min-w-48 flex-1">
                <Link
                  href={`/rents/${rent.id}`}
                  className="wrap-anywhere font-bold hover:underline"
                >
                  {otherSide(rent, user.id).fullName}: {rent.post.title}
                </Link>
                <p className="mt-0.5 text-[13px] text-muted">
                  {dateRange(rent.start_date, rent.end_date)} · {taka(rent.agreed_price)}
                  {rent.agreed_price !== null && " /day"}
                </p>
              </div>
              <div className="flex gap-2">
                <ConfirmButton
                  label="Confirm"
                  variant="primary"
                  title="Confirm this rent?"
                  text="Both sides will see each other's phone number. Other requests for the same days are declined."
                  action={confirmRent.bind(null, rent.id)}
                />
                <ConfirmButton
                  label="Decline"
                  variant="outline"
                  title="Decline this rent?"
                  text="The other person will see that you declined. You cannot undo this."
                  action={declineRent.bind(null, rent.id)}
                />
              </div>
            </article>
          ))}
        </div>

        <RecentChats />
      </section>

      <section
        id="my-rents"
        className="flex scroll-mt-6 flex-col gap-3.5 rounded-3xl border border-line bg-white p-5 sm:p-6"
      >
        <h2 className="font-display text-[22px] font-bold">My rents</h2>
        {rents.length === 0 && (
          <EmptyState title="No rents yet" text="Find a vehicle in the feed and ask for your days.">
            <Link href="/" className="mt-1 text-sm font-semibold text-ocean underline">
              Go to the feed
            </Link>
          </EmptyState>
        )}
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {rents.map((rent) => (
            <li key={rent.id}>
              <Link
                href={`/rents/${rent.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3 hover:bg-mist"
              >
                <span className="min-w-0">
                  <b className="block truncate text-sm">{rent.post.title}</b>
                  <span className="text-[13px] text-muted">
                    {dateRange(rent.start_date, rent.end_date)} ·{" "}
                    {otherSide(rent, user.id).fullName}
                  </span>
                </span>
                <Badge status={rent.status} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
