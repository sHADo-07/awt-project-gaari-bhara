import Form from "next/form";
import { today } from "@/lib/format";
import type { District } from "@/lib/types";
import type { Filters } from "./filters";

const LABEL = "flex flex-col gap-1 text-xs font-semibold text-muted";
const INPUT = "min-h-8 w-full bg-transparent text-base font-medium text-navy";

type Props = { filters: Filters; districts: District[] };

export function SearchForm({ filters, districts }: Props) {
  const divisions = Object.groupBy(districts, (district) => district.division);
  const moreIsOpen = Boolean(filters.minPrice || filters.maxPrice || filters.open);

  return (
    <Form
      key={JSON.stringify(filters)}
      action="/"
      role="search"
      className="rounded-t-[18px] bg-white p-2.5 text-navy"
    >
      {filters.type && <input type="hidden" name="type" value={filters.type} />}
      {filters.categoryId && <input type="hidden" name="categoryId" value={filters.categoryId} />}
      {filters.withDriver && <input type="hidden" name="withDriver" value="true" />}

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[2fr_1.2fr_1fr_1fr_auto] lg:divide-x lg:divide-line">
        <label className={`${LABEL} px-3 py-2`}>
          What are you looking for?
          <input
            name="q"
            maxLength={100}
            defaultValue={filters.q}
            placeholder="Toyota Axio"
            className={INPUT}
          />
        </label>
        <label className={`${LABEL} px-3 py-2`}>
          District
          <select name="districtId" defaultValue={filters.districtId ?? ""} className={INPUT}>
            <option value="">Anywhere</option>
            {Object.entries(divisions).map(([division, items]) => (
              <optgroup key={division} label={division}>
                {items?.map((district) => (
                  <option key={district.id} value={district.id}>
                    {district.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className={`${LABEL} px-3 py-2`}>
          From
          <input
            type="date"
            name="dateFrom"
            min={today()}
            defaultValue={filters.dateFrom}
            className={INPUT}
          />
        </label>
        <label className={`${LABEL} px-3 py-2`}>
          To
          <input
            type="date"
            name="dateTo"
            min={today()}
            defaultValue={filters.dateTo}
            className={INPUT}
          />
        </label>
        <button className="min-h-14 cursor-pointer rounded-xl bg-brand px-8 font-bold hover:bg-sky-300 sm:col-span-2 lg:col-span-1">
          Search
        </button>
      </div>

      <details open={moreIsOpen} className="px-3 pb-1 pt-2 text-sm">
        <summary className="w-fit cursor-pointer font-semibold text-ocean">
          Price and availability
        </summary>
        <div className="flex flex-wrap items-end gap-5 pb-2 pt-3">
          <label className={LABEL}>
            Lowest price (Tk/day)
            <input
              type="number"
              name="minPrice"
              min={0}
              step={1}
              defaultValue={filters.minPrice}
              className="min-h-11 w-40 rounded-xl border border-slate-300 px-3 text-[15px] text-navy"
            />
          </label>
          <label className={LABEL}>
            Highest price (Tk/day)
            <input
              type="number"
              name="maxPrice"
              min={0}
              step={1}
              defaultValue={filters.maxPrice}
              className="min-h-11 w-40 rounded-xl border border-slate-300 px-3 text-[15px] text-navy"
            />
          </label>
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              name="open"
              value="1"
              defaultChecked={Boolean(filters.open)}
              className="size-4.5 accent-ocean"
            />
            Only vehicles that are open now
          </label>
        </div>
      </details>
    </Form>
  );
}
