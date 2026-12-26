"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold">This page did not load</h1>
      <p className="text-muted">The server did not answer in time. Your data is safe.</p>
      <Button className="mt-3" onClick={() => retry()}>
        Try again
      </Button>
    </main>
  );
}
