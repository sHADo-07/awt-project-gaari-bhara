import { Skeleton } from "@/components/ui/states";

export default function FeedLoading() {
  return (
    <main aria-busy="true" className="flex-1">
      <p className="sr-only">Loading posts…</p>
      <div className="h-96 bg-navy" />
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-8 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-80" />
        ))}
      </div>
    </main>
  );
}
