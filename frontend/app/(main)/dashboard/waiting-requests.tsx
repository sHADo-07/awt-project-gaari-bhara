import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { EmptyState } from "@/components/ui/states";
import { dateRange, taka } from "@/lib/format";
import { otherSide } from "@/lib/rent";
import type { Rent } from "@/lib/types";
import { confirmRent, declineRent } from "./actions";

type Props = { rents: Rent[]; userId: string };

/** Requests that the logged-in person can confirm or decline. */
export function WaitingRequests({ rents, userId }: Props) {
  return (
    <div className="flex flex-col gap-3.5 rounded-3xl border border-line bg-white p-5 sm:p-6">
      <h2 className="font-display text-[22px] font-bold">Needs your answer</h2>
      {rents.length === 0 && (
        <EmptyState
          title="No requests waiting"
          text="When someone asks to rent on your post, you can confirm or decline it here."
        />
      )}
      {rents.map((rent) => (
        <article
          key={rent.id}
          className="flex flex-wrap items-center gap-3.5 rounded-2xl bg-slate-50 p-4"
        >
          <Avatar name={otherSide(rent, userId).fullName} />
          <div className="min-w-48 flex-1">
            <Link
              href={`/rents/${rent.id}`}
              className="wrap-anywhere font-bold hover:underline"
            >
              {otherSide(rent, userId).fullName}: {rent.post.title}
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
  );
}
