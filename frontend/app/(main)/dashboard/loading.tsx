import { Skeleton } from "@/components/ui/states";

export default function DashboardLoading() {
  return (
    <main
      aria-busy="true"
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8"
    >
      <p className="sr-only">Loading your dashboard…</p>
      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
      <Skeleton className="h-48" />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-60" />
        <Skeleton className="h-60" />
      </div>
    </main>
  );
}
