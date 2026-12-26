import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonStyle } from "@/components/ui/button";
import { dateRange } from "@/lib/format";
import type { Person, Rent } from "@/lib/types";
import { getMyRents } from "./my-rents";

type Props = { postId: string; person: Person };

const TEXT: Partial<Record<Rent["status"], string>> = {
  PENDING: "Waiting for an answer. Phone numbers are shared after it is confirmed.",
  CONFIRMED: "Confirmed. You can see each other's phone number.",
  ONGOING: "The vehicle is on the road.",
  ENDED: "This rent has ended.",
};

/** For the chat page: the newest rent of this post with this person. */
export async function RentWith({ postId, person }: Props) {
  const rents = await getMyRents();
  const rent = rents.find(
    (item) => item.post_id === postId && [item.owner_id, item.renter_id].includes(person.id),
  );

  return (
    <section className="flex flex-col items-start gap-3 rounded-[22px] bg-navy p-5 text-white">
      <h2 className="font-display text-lg font-bold">Rent with {person.fullName}</h2>
      {rent ? (
        <>
          <Badge status={rent.status} />
          <p className="text-sm text-slate-300">
            {dateRange(rent.start_date, rent.end_date)}. {TEXT[rent.status]}
          </p>
          <Link href={`/rents/${rent.id}`} className={`${buttonStyle("primary", "sm")} w-full`}>
            Open rent
          </Link>
        </>
      ) : (
        <>
          <p className="text-sm text-slate-300">
            No rent yet. After you agree on the price, start one from the post.
          </p>
          <Link href={`/posts/${postId}`} className={`${buttonStyle("primary", "sm")} w-full`}>
            Open the post
          </Link>
        </>
      )}
    </section>
  );
}
