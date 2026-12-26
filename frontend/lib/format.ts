const TIME_ZONE = "Asia/Dhaka";
const DAY = 24 * 60 * 60 * 1000;

// The API keeps prices in poisha (1 taka = 100 poisha).
export function taka(poisha: number | null) {
  if (poisha === null) return "Price in chat";
  return `Tk ${(poisha / 100).toLocaleString("en-US")}`;
}

export function shortDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: TIME_ZONE,
  });
}

export function dateRange(from: string, to: string) {
  return from === to ? shortDate(from) : `${shortDate(from)} → ${shortDate(to)}`;
}

export function fullDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
  });
}

export function clockTime(date: string) {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  });
}

export function dayOf(date: string) {
  return new Date(date).toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}

export function timeAgo(date: string) {
  const minutes = Math.floor((Date.now() - Date.parse(date)) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return plural(minutes, "minute") + " ago";
  if (minutes < 60 * 24) return plural(Math.floor(minutes / 60), "hour") + " ago";
  const days = Math.floor(minutes / (60 * 24));
  return days < 30 ? plural(days, "day") + " ago" : fullDate(date);
}

export function countDays(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;
}

export function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export function capitalize(text: string) {
  return text.charAt(0) + text.slice(1).toLowerCase().replaceAll("_", " ");
}

export function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function today() {
  return dayOf(new Date().toISOString());
}

export function longToday() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: TIME_ZONE,
  });
}

export function greeting() {
  const hour = Number(
    new Date().toLocaleTimeString("en-GB", { hour: "2-digit", hour12: false, timeZone: TIME_ZONE }),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function addDays(date: string, days: number) {
  return new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);
}

export function weekStart(date: string) {
  const weekday = new Date(date).getUTCDay();
  return addDays(date, -((weekday + 6) % 7));
}
