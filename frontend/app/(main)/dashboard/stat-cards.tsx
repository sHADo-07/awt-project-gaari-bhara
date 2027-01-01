type Stat = { label: string; value: string | number; note: string };

export function StatCards({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3.5">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4.5"
        >
          <dt className="text-[13px] text-muted">{stat.label}</dt>
          <dd className="font-display text-[34px] font-bold leading-none">{stat.value}</dd>
          <dd className="text-xs font-semibold text-ocean">{stat.note}</dd>
        </div>
      ))}
    </dl>
  );
}
