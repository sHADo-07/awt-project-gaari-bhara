import Link from "next/link";
import { buttonStyle } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold">We could not find that page</h1>
      <p className="text-muted">The link may be old, or the post may have been hidden.</p>
      <Link href="/" className={`${buttonStyle()} mt-3`}>
        Go to the feed
      </Link>
    </main>
  );
}
