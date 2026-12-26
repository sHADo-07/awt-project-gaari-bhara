import { clockTime, dayOf, shortDate, today } from "@/lib/format";

export function chatTime(date: string) {
  return dayOf(date) === today() ? clockTime(date) : shortDate(date);
}

export function chatDay(date: string) {
  return dayOf(date) === today() ? "Today" : shortDate(date);
}
