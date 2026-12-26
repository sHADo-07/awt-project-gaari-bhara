import { Skeleton } from "@/components/ui/states";

export default function PostLoading() {
  return (
    <main aria-busy="true" className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-8">
      <p className="sr-only">Loading the post…</p>
      <Skeleton className="mb-6 h-28 max-w-xl" />
      <div className="grid gap-7 lg:grid-cols-[1fr_380px]">
        <Skeleton className="aspect-video" />
        <Skeleton className="h-96" />
      </div>
    </main>
  );
}
