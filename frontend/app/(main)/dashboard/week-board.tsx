import Link from "next/link";
import { EmptyState } from "@/components/ui/states";
import { addDays, dateRange, weekStart } from "@/lib/format";
import { otherSide } from "@/lib/rent";
import type { Rent } from "@/lib/types";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Props = { rents: Rent[]; today: string; userId: string };

export function WeekBoard({ rents, today, userId }: Props) {
  const monday = weekStart(today);
  const days = DAY_NAMES.map((name, index) => ({ name, date: addDays(monday, index) }));
  const sunday = days[6].date;
  const visible = rents.filter((rent) => rent.start_date <= sunday && rent.end_date >= monday);

  return (
    <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-[22px] font-bold">On the road this week</h2>
        <span className="text-[13px] text-muted">{dateRange(monday, sunday)}</span>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="Nothing booked this week"
          text="Confirmed and running rents show here, day by day."
        />
      ) : (
        <div className="overflow-x-auto">
          <div className="grid min-w-[720px] grid-cols-[180px_repeat(7,minmax(0,1fr))] items-center gap-1.5 text-xs">
            <span />
            {days.map((day) => (
              <span
                key={day.date}
                className={day.date === today ? "font-bold text-ocean" : "text-muted"}
              >
                {day.name} {Number(day.date.slice(8))}
              </span>
            ))}
            {visible.map((rent) => {
              const first = days.findIndex((day) => day.date >= rent.start_date);
              const last = days.findLastIndex((day) => day.date <= rent.end_date);
              const isOnRoad = rent.status === "ONGOING";
              return (
                <div key={rent.id} className="contents">
                  <b className="col-start-1 truncate pr-2 text-sm">{rent.post.title}</b>
                  <Link
                    href={`/rents/${rent.id}`}
                    style={{ gridColumn: `${first + 2} / ${last + 3}` }}
                    className={`flex min-h-10 items-center overflow-hidden whitespace-nowrap rounded-[10px] px-3 font-semibold ${
                      isOnRoad ? "bg-navy text-white" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {isOnRoad ? "On rent" : "Booked"} · {otherSide(rent, userId).fullName}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
