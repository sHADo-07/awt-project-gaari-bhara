import { dateRange, shortDate } from "@/lib/format";
import type { Post } from "@/lib/types";

export function availability({ dateFrom, dateTo }: Pick<Post, "dateFrom" | "dateTo">) {
  if (dateFrom && dateTo) return dateRange(dateFrom, dateTo);
  if (dateFrom) return `From ${shortDate(dateFrom)}`;
  if (dateTo) return `Until ${shortDate(dateTo)}`;
  return "Flexible dates";
}

export function place({ district, areaNote }: Pick<Post, "district" | "areaNote">) {
  return [district.name, areaNote].filter(Boolean).join(" · ");
}
