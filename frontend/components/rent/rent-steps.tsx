import { shortDate } from "@/lib/format";
import type { Rent, RentHistoryEntry, RentStatus } from "@/lib/types";

type Step = { label: string; when: string; state: "done" | "now" | "next" };

const DOT = {
  done: "bg-navy text-white",
  now: "bg-brand shadow-[0_0_0_6px_#bae6fd]",
  next: "border-2 border-slate-300 bg-slate-100 text-muted",
};

function buildSteps(rent: Rent, history: RentHistoryEntry[]): Step[] {
  const dateOf = (status: RentStatus) =>
    history.find((entry) => entry.new_status === status)?.created_at;

  const steps: { label: string; status: RentStatus; due: string }[] = [
    { label: "Requested", status: "PENDING", due: "" },
    { label: "Confirmed", status: "CONFIRMED", due: "waiting" },
    { label: "On rent", status: "ONGOING", due: `from ${shortDate(rent.start_date)}` },
    { label: "Ended", status: "ENDED", due: `due ${shortDate(rent.end_date)}` },
  ];

  return [
    ...steps.map(({ label, status, due }): Step => {
      const date = dateOf(status);
      const isNow = rent.status === status && status !== "ENDED";
      return {
        label,
        when: date ? shortDate(date) : due,
        state: isNow ? "now" : date ? "done" : "next",
      };
    }),
    {
      label: "Reviewed",
      when: rent.reviewed_by_me ? "thank you" : "after the end",
      state: rent.reviewed_by_me ? "done" : rent.status === "ENDED" ? "now" : "next",
    },
  ];
}

export function RentSteps({ rent, history }: { rent: Rent; history: RentHistoryEntry[] }) {
  const steps = buildSteps(rent, history);

  return (
    <section
      aria-label="Rent progress"
      className="rounded-3xl border border-line bg-white px-3 py-6 sm:px-8 sm:py-7"
    >
      <ol className="grid grid-cols-5">
        {steps.map((step, index) => (
          <li
            key={step.label}
            aria-current={step.state === "now" ? "step" : undefined}
            className="relative flex flex-col items-center gap-2 px-0.5 text-center"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={`absolute right-1/2 top-5 h-1 w-full ${
                  step.state === "next" ? "bg-slate-200" : "bg-navy"
                }`}
              />
            )}
            <span
              className={`relative z-10 flex size-11 items-center justify-center rounded-full font-bold ${DOT[step.state]}`}
            >
              {step.state === "done" ? "✓" : index + 1}
            </span>
            <b className="whitespace-nowrap text-[11px] sm:text-[15px]">{step.label}</b>
            <span className="text-[11px] text-muted sm:text-[13px]">{step.when}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
