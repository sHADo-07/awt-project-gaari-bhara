import Link from "next/link";
import { buttonStyle } from "@/components/ui/button";
import { plural } from "@/lib/format";
import type { Page } from "@/lib/types";

type Props = { meta: Page<unknown>["meta"]; word: string; linkTo: (page: number) => string };

export function Pagination({ meta, word, linkTo }: Props) {
  const { page, total, totalPages } = meta;
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center gap-2 text-sm">
      <span className="mr-auto text-muted">
        {plural(total, word)} · page {page} of {Math.max(1, totalPages)}
      </span>
      {page > 1 && (
        <Link href={linkTo(page - 1)} className={buttonStyle("outline", "sm")}>
          ← Previous
        </Link>
      )}
      {page < totalPages && (
        <Link href={linkTo(page + 1)} className={buttonStyle("outline", "sm")}>
          Next →
        </Link>
      )}
    </nav>
  );
}
