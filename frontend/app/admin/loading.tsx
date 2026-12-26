import { Skeleton } from "@/components/ui/states";

export default function AdminLoading() {
  return (
    <main
      aria-busy="true"
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8"
    >
      <p className="sr-only">Loading…</p>
      <Skeleton className="h-14 w-60" />
      <Skeleton className="h-36" />
      <Skeleton className="h-72" />
    </main>
  );
}
