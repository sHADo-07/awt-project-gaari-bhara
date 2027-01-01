import { shortDate } from "@/lib/format";

const CHART_HEIGHT = 170;

type Week = { start: string; offers: number; requests: number };

/** One bar per week. The busiest week has the full height. */
export function WeekChart({ weeks }: { weeks: Week[] }) {
  const busiest = Math.max(1, ...weeks.map((week) => week.offers + week.requests));

  return (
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
  );
}
