import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyle } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { NewestUsers } from "./newest-users";
import { getOverview } from "./overview";
import { RentStatusBar } from "./rent-status-bar";
import { WeekChart } from "./week-chart";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  await requireUser("ADMIN");
  const { cards, weeks, rentStatus, newestUsers } = await getOverview();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8 lg:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold">Overview</h1>
          <p className="mt-1.5 text-[15px] text-muted">Live numbers from the system</p>
        </div>
        <div className="flex gap-2.5">
          <Link href="/admin/posts" className={buttonStyle("dark", "sm")}>
            Moderate posts
          </Link>
          <Link href="/admin/users" className={buttonStyle("outline", "sm")}>
            Manage users
          </Link>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card, index) => (
          <div
            key={card.label}
            className={`flex flex-col gap-1.5 rounded-3xl p-5 ${
              index === 0 ? "bg-brand" : "border border-line bg-white"
            }`}
          >
            <dt className={`text-sm ${index === 0 ? "font-semibold" : "text-muted"}`}>
              {card.label}
            </dt>
            <dd className="font-display text-[44px] font-bold leading-none">{card.value}</dd>
            <dd className={`text-[13px] ${index === 0 ? "" : "font-semibold text-ocean"}`}>
              {card.note}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.6fr_1fr]">
        <WeekChart weeks={weeks} />

        <RentStatusBar items={rentStatus} />
      </div>

      <NewestUsers users={newestUsers} />
    </main>
  );
}
