export function UnreadCount({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-bold text-navy">
      {count}
      <span className="sr-only"> unread</span>
    </span>
  );
}
