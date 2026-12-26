import { readPage, readParam } from "@/lib/query";

export type Filters = {
  q?: string;
  type?: string;
  categoryId?: string;
  districtId?: string;
  dateFrom?: string;
  dateTo?: string;
  minPrice?: string;
  maxPrice?: string;
  withDriver?: string;
  open?: string;
};

const KEYS: (keyof Filters)[] = [
  "q",
  "type",
  "categoryId",
  "districtId",
  "dateFrom",
  "dateTo",
  "minPrice",
  "maxPrice",
  "withDriver",
  "open",
];

export function readFilters(params: Record<string, string | string[] | undefined>) {
  const filters: Filters = Object.fromEntries(KEYS.map((key) => [key, readParam(params, key)]));
  return { filters, page: readPage(params) };
}

// People type taka, the API wants poisha.
const toPoisha = (taka?: string) => (taka ? String(Number(taka) * 100) : undefined);

export function toApiQuery({ open, minPrice, maxPrice, ...rest }: Filters) {
  return {
    ...rest,
    minPrice: toPoisha(minPrice),
    maxPrice: toPoisha(maxPrice),
    rentStatus: open ? "OPEN" : undefined,
  };
}
