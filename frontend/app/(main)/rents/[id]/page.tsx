import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatButton } from "@/components/chat/chat-button";
import { RentActions } from "@/components/rent/rent-actions";
import { RentSteps } from "@/components/rent/rent-steps";
import { Badge } from "@/components/ui/badge";
import { buttonStyle } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import {
  clockTime,
  countDays,
  dateRange,
  fullDate,
  plural,
  shortDate,
  taka,
  today,
} from "@/lib/format";
import { otherSide } from "@/lib/rent";
import type { Contact, Rent, RentHistoryEntry, RentStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Rent" };

const HISTORY_TEXT: Record<RentStatus, string> = {
  PENDING: "Asked to rent",
  CONFIRMED: "Confirmed the rent",
  ONGOING: "Handed over the vehicle",
  ENDED: "Returned the vehicle",
  DECLINED: "Declined the request",
  CANCELLED: "Cancelled the rent",
  EXPIRED: "Request expired",
};

const STOPPED: Partial<Record<RentStatus, string>> = {
  DECLINED: "This request was declined.",
  CANCELLED: "This rent was cancelled.",
  EXPIRED: "Nobody answered this request before its first day, so it expired.",
};

// The API writes these notes by itself, so they add nothing for the reader.
const isAutomaticNote = (note: string) =>
  /^Rent (requested|confirm|decline|cancel|handover|end)$/.test(note);

async function getRent(id: string) {
  try {
    return await api<Rent>(`/rents/${id}`);
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) notFound();
    throw error;
  }
}

function nextStep(rent: Rent, otherName: string) {
  if (rent.status === "PENDING" && !rent.actions.includes("confirm")) {
    return `Waiting for ${otherName} to answer.`;
  }
  if (rent.status === "CONFIRMED" && !rent.actions.includes("handover")) {
    return `Next: ${otherName} hands over the vehicle.`;
  }
  if (rent.status === "ONGOING" && !rent.actions.includes("end")) {
    return `Next: ${otherName} returns the vehicle and ends the rent.`;
  }
}

function progressText(rent: Rent) {
  const total = countDays(rent.start_date, rent.end_date);
  const day = countDays(rent.start_date, today());
  if (rent.status !== "ONGOING" || day < 1) return null;
  return day > total ? `${plural(day - total, "day")} late` : `day ${day} of ${total}`;
}

export default async function RentPage({ params }: PageProps<"/rents/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const rent = await getRent(id);
  const hasContact = ["CONFIRMED", "ONGOING", "ENDED"].includes(rent.status);
  const [history, contact] = await Promise.all([
    api<RentHistoryEntry[]>(`/rents/${id}/history`),
    hasContact ? api<Contact>(`/rents/${id}/contact`) : null,
  ]);

  const other = otherSide(rent, user.id);
  const days = countDays(rent.start_date, rent.end_date);
  const nameOf = (person: Rent["owner"]) =>
    person.id === user.id ? `${person.fullName} (you)` : person.fullName;
  const progress = progressText(rent);
  const stopped = STOPPED[rent.status];
  const hint = nextStep(rent, other.fullName);

  const facts = [
    ["Renter", nameOf(rent.renter)],
    ["Owner", nameOf(rent.owner)],
    ["Dates", `${dateRange(rent.start_date, rent.end_date)} · ${plural(days, "day")}`],
    [
      "Agreed price",
      rent.agreed_price === null
        ? "Agreed in chat"
        : `${taka(rent.agreed_price)} /day · ${taka(rent.agreed_price * days)}`,
    ],
  ];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8 lg:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/dashboard#my-rents" className="text-sm font-semibold text-ocean">
            ← My rents
          </Link>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight">{rent.post.title}</h1>
        </div>
        <p className="flex items-center gap-2.5 text-sm font-semibold">
          <Badge status={rent.status} />
          {progress}
        </p>
      </div>

      {stopped ? (
        <p className="rounded-3xl border border-line bg-white p-6 text-[15px]">
          <b>{stopped}</b> The days are free again.
        </p>
      ) : (
        <RentSteps rent={rent} history={history} />
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          <section className="rounded-3xl border border-line bg-white p-6">
            <dl className="grid gap-4.5 sm:grid-cols-2">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[13px] text-muted">{label}</dt>
                  <dd className="font-bold">{value}</dd>
                </div>
              ))}
            </dl>
            {rent.post.status !== "HIDDEN" && (
              <Link
                href={`/posts/${rent.post_id}`}
                className="mt-4.5 inline-block text-sm font-semibold text-ocean"
              >
                View the post →
              </Link>
            )}
          </section>

          <section className="flex flex-wrap items-center gap-4 rounded-3xl bg-mist p-6">
            {contact ? (
              <p className="min-w-52 flex-1">
                <b className="block">Contact {contact.name}</b>
                <span className="text-sm text-sky-900">
                  <a href={`tel:${contact.phone}`} className="underline">
                    {contact.phone}
                  </a>{" "}
                  ·{" "}
                  <a href={`mailto:${contact.email}`} className="break-all underline">
                    {contact.email}
                  </a>
                </span>
              </p>
            ) : (
              <p className="min-w-52 flex-1">
                <b className="block">Contact is locked</b>
                <span className="text-sm text-sky-900">
                  Phone and email open up when the rent is confirmed.
                </span>
              </p>
            )}
            <ChatButton post={rent.post} user={user} personId={other.id} label="Open chat" />
          </section>

          {hint && <p className="text-[15px] text-muted">{hint}</p>}
          <div className="flex flex-wrap gap-3 empty:hidden">
            <RentActions rent={rent} />
            {rent.status === "ENDED" && (
              <Link
                href={`/rents/${rent.id}/review`}
                className={buttonStyle(rent.reviewed_by_me ? "outline" : "primary", "sm")}
              >
                {rent.reviewed_by_me ? "See reviews" : `Review ${other.fullName}`}
              </Link>
            )}
          </div>
        </div>

        <aside className="rounded-3xl bg-navy p-6 text-white">
          <h2 className="mb-4 font-display text-xl font-bold">History</h2>
          <ul className="flex flex-col gap-4">
            {history.toReversed().map((entry) => (
              <li key={entry.id} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 size-2.5 shrink-0 rounded-full bg-brand"
                />
                <p>
                  <b className="block text-sm">
                    {HISTORY_TEXT[entry.new_status]}
                    {entry.new_status === "PENDING" &&
                      ` ${dateRange(rent.start_date, rent.end_date)}`}
                  </b>
                  <span className="text-[13px] text-slate-300">
                    {entry.changed_by_name ?? "Automatic"} · {shortDate(entry.created_at)},{" "}
                    {clockTime(entry.created_at)}
                  </span>
                  {entry.note && !isAutomaticNote(entry.note) && (
                    <span className="block text-[13px] text-slate-300">“{entry.note}”</span>
                  )}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-white/15 pt-4 text-[13px] text-slate-300">
            Requested on {fullDate(rent.created_at)}
          </p>
        </aside>
      </div>
    </main>
  );
}
