const COLOURS: Record<string, string> = {
  OPEN: "bg-green-100 text-green-800",
  ACTIVE: "bg-green-100 text-green-800",
  NEWEST: "bg-mist text-sky-800",
  PENDING: "bg-violet-100 text-violet-800",
  REQUEST: "bg-violet-100 text-violet-800",
  BOOKED: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-amber-100 text-amber-800",
  OFFER: "bg-mist text-sky-800",
  ON_RENT: "bg-mist text-sky-800",
  ONGOING: "bg-mist text-sky-800",
  HIDDEN: "bg-red-100 text-red-800",
  SUSPENDED: "bg-red-100 text-red-800",
  DECLINED: "bg-red-100 text-red-800",
};

const LABELS: Record<string, string> = {
  PENDING: "Requested",
  ONGOING: "On rent",
};

export function Badge({ status }: { status: string }) {
  const label = LABELS[status] ?? status.replace("_", " ");
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
        COLOURS[status] ?? "bg-slate-100 text-slate-700"
      }`}
    >
      {label}
    </span>
  );
}
