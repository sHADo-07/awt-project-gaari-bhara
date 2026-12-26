import Link from "next/link";
import { buttonStyle } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { shortDate } from "@/lib/format";
import { otherSide } from "@/lib/rent";
import { getMyRents } from "./my-rents";

/** For a booked post: who has it, until when, and a link to the rent. */
export async function ActiveRentLink({ postId }: { postId: string }) {
  const [user, rents] = await Promise.all([requireUser(), getMyRents()]);
  const rent =
    rents.find((item) => item.post_id === postId && item.status === "ONGOING") ??
    rents.find((item) => item.post_id === postId && item.status === "CONFIRMED");
  if (!rent) return null;

  return (
    <>
      <p className="text-[13px] text-muted">
        With {otherSide(rent, user.id).fullName} until {shortDate(rent.end_date)}
      </p>
      <Link href={`/rents/${rent.id}`} className={buttonStyle("dark", "sm")}>
        Open rent
      </Link>
    </>
  );
}
