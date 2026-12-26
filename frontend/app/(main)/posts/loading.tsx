import { Skeleton } from "@/components/ui/states";

export default function PostFormLoading() {
  return (
    <main aria-busy="true" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">
      <p className="sr-only">Loading the form…</p>
      <Skeleton className="mb-6 h-16 w-72" />
      <div className="grid gap-7 lg:grid-cols-[1fr_340px]">
        <Skeleton className="h-[640px]" />
        <Skeleton className="h-80" />
      </div>
    </main>
  );
}
