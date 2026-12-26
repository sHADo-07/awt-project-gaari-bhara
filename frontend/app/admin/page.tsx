import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonStyle } from "@/components/ui/button";
import { shortDate } from "@/lib/format";
import { getOverview } from "./overview";

export const metadata: Metadata = { title: "Admin overview" };

const CHART_HEIGHT = 170;

export default async function AdminOverviewPage() {
  const { cards, weeks, rentStatus, newestUsers } = await getOverview();
  const busiest = Math.max(1, ...weeks.map((week) => week.offers + week.requests));
  const activePosts = Math.max(
    1,
    rentStatus.reduce((sum, item) => sum + item.count, 0),
  );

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
        <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-bold">New posts per week</h2>
            <p className="flex items-center gap-2 text-[13px] text-muted">
              <span className="size-2.5 rounded-sm bg-brand" /> Offers
              <span className="ml-2 size-2.5 rounded-sm bg-navy" /> Requests
            </p>
          </div>
          <ol className="flex items-end gap-3 sm:gap-5">
            {weeks.map((week) => (
              <li
                key={week.start}
                className="flex flex-1 flex-col items-center justify-end gap-1.5 text-xs"
                aria-label={`Week of ${shortDate(week.start)}: ${week.offers} offers, ${week.requests} requests`}
              >
                <b>{week.offers + week.requests}</b>
                <div className="w-full max-w-14 overflow-hidden rounded-t-[10px] border-b border-line">
                  <div
                    className="bg-brand"
                    style={{ height: (week.offers / busiest) * CHART_HEIGHT }}
                  />
                  <div
                    className="bg-navy"
                    style={{ height: (week.requests / busiest) * CHART_HEIGHT }}
                  />
                </div>
                <span className="whitespace-nowrap text-muted">{shortDate(week.start)}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-4 rounded-3xl bg-navy p-5 text-white sm:p-6">
          <h2 className="font-display text-xl font-bold">Active posts by rent status</h2>
          <div aria-hidden="true" className="flex h-4.5 overflow-hidden rounded-full bg-white/10">
            {rentStatus.map((item) => (
              <span
                key={item.label}
                className={item.colour}
                style={{ width: `${(item.count / activePosts) * 100}%` }}
              />
            ))}
          </div>
          <ul className="flex flex-col gap-3 text-sm">
            {rentStatus.map((item) => (
              <li key={item.label} className="flex items-center gap-2">
                <span className={`size-2.5 rounded-sm ${item.colour}`} />
                {item.label}
                <b className="ml-auto">{item.count}</b>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-display text-xl font-bold">Newest users</h2>
          <Link href="/admin/users" className="text-sm font-semibold text-ocean">
            All users →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-line text-xs text-muted">
              <tr>
                {["Name", "Email", "Role", "Joined", "Status"].map((heading) => (
                  <th key={heading} scope="col" className="px-3 py-2.5 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {newestUsers.map((user) => (
                <tr key={user.id}>
                  <th scope="row" className="px-3 py-3 font-semibold">
                    {user.fullName}
                  </th>
                  <td className="px-3">{user.email}</td>
                  <td className="px-3 capitalize">{user.role.toLowerCase()}</td>
                  <td className="px-3">{shortDate(user.createdAt)}</td>
                  <td className="px-3">
                    <Badge status={user.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
