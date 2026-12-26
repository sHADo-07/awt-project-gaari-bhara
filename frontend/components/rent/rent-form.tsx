import Link from "next/link";
import { buttonStyle } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { BookedDates, PostDetail, User } from "@/lib/types";
import { RentRequestForm } from "./rent-request-form";

type Props = { post: PostDetail; user: User | null };

function whyNot(post: PostDetail, user: User) {
  const isOffer = post.postType === "OFFER";
  if (post.status !== "ACTIVE") return "This post is closed. You cannot ask for it any more.";
  if (user.role === "ADMIN") return "You are an admin, so you cannot rent.";
  if (isOffer && user.role !== "RENTER") return "Only renters can ask for this vehicle.";
  if (!isOffer && user.role !== "OWNER") return "Only owners can answer this request.";
}

export async function RentForm({ post, user }: Props) {
  if (!user) {
    return (
      <>
        <p className="text-sm text-muted">Log in to ask for your days.</p>
        <Link href={`/login?next=/posts/${post.id}`} className={buttonStyle()}>
          Log in to rent
        </Link>
      </>
    );
  }

  const reason = whyNot(post, user);
  if (reason) return <p className="rounded-xl bg-slate-100 p-3.5 text-sm">{reason}</p>;

  const booked = await api<BookedDates[]>(`/posts/${post.id}/booked-dates`);
  return <RentRequestForm post={post} booked={booked} />;
}
