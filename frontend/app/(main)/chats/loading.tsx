import { Skeleton } from "@/components/ui/states";

export default function InboxLoading() {
  return (
    <main aria-busy="true" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">
      <p className="sr-only">Loading your chats…</p>
      <Skeleton className="mb-6 h-16 w-72" />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-52" />
        ))}
      </div>
    </main>
  );
}
