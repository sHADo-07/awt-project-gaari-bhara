import type { ReactNode } from "react";

type EmptyProps = { title: string; text: string; children?: ReactNode };

export function EmptyState({ title, text, children }: EmptyProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 px-5 py-8 text-center">
      <b className="text-[15px]">{title}</b>
      <p className="max-w-sm text-sm text-muted">{text}</p>
      {children}
    </div>
  );
}

export function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-3xl bg-slate-200 ${className}`} />;
}
