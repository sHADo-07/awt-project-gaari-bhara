import { Skeleton } from "@/components/ui/states";

export default function RentLoading() {
  return (
    <main
      aria-busy="true"
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8"
    >
      <p className="sr-only">Loading the rent…</p>
      <Skeleton className="h-16 max-w-lg" />
      <Skeleton className="h-36" />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </main>
  );
}
