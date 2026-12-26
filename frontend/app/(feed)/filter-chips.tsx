import Link from "next/link";
import { withQuery } from "@/lib/query";
import type { Category } from "@/lib/types";
import type { Filters } from "./filters";

type Props = { filters: Filters; categories: Category[] };

export function FilterChips({ filters, categories }: Props) {
  const chips = [
    {
      label: "All",
      isOn: !filters.type && !filters.categoryId && !filters.withDriver,
      change: { type: undefined, categoryId: undefined, withDriver: undefined },
    },
    ...[
      { label: "Offers", type: "OFFER" },
      { label: "Requests", type: "REQUEST" },
    ].map(({ label, type }) => ({
      label,
      isOn: filters.type === type,
      change: { type: filters.type === type ? undefined : type },
    })),
    ...categories.map(({ id, name }) => {
      const isOn = filters.categoryId === String(id);
      return { label: name, isOn, change: { categoryId: isOn ? undefined : String(id) } };
    }),
    {
      label: "With driver",
      isOn: filters.withDriver === "true",
      change: { withDriver: filters.withDriver === "true" ? undefined : "true" },
    },
  ];

  return (
    <nav aria-label="Filters" className="flex flex-wrap gap-2">
      {chips.map(({ label, isOn, change }) => (
        <Link
          key={label}
          href={withQuery("/", { ...filters, ...change })}
          aria-current={isOn ? "true" : undefined}
          className={`flex min-h-10 items-center rounded-full border px-4 text-sm ${
            isOn
              ? "border-navy bg-navy font-semibold text-white"
              : "border-line bg-white font-medium hover:bg-mist"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
