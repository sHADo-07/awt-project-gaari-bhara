import { Skeleton } from "@/components/ui/states";

export default function MyPostsLoading() {
  return (
    <main aria-busy="true" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">
      <p className="sr-only">Loading your posts…</p>
      <Skeleton className="mb-6 h-16 w-72" />
      <div className="grid gap-4.5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-72" />
        ))}
      </div>
    </main>
  );
}
