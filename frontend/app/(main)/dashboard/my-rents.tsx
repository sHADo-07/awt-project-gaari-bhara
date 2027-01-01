import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { dateRange } from "@/lib/format";
import { otherSide } from "@/lib/rent";
import type { Rent } from "@/lib/types";

type Props = { rents: Rent[]; userId: string };

export function MyRents({ rents, userId }: Props) {
  return (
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
                  {otherSide(rent, userId).fullName}
                </span>
              </span>
              <Badge status={rent.status} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
