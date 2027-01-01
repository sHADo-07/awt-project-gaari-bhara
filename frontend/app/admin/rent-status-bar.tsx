type Item = { label: string; count: number; colour: string };

export function RentStatusBar({ items }: { items: Item[] }) {
  const total = Math.max(
    1,
    items.reduce((sum, item) => sum + item.count, 0),
  );

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-navy p-5 text-white sm:p-6">
      <h2 className="font-display text-xl font-bold">Active posts by rent status</h2>
      <div aria-hidden="true" className="flex h-4.5 overflow-hidden rounded-full bg-white/10">
        {items.map((item) => (
          <span
            key={item.label}
            className={item.colour}
            style={{ width: `${(item.count / total) * 100}%` }}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-3 text-sm">
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <span className={`size-2.5 rounded-sm ${item.colour}`} />
            {item.label}
            <b className="ml-auto">{item.count}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}
