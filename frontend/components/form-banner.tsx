import type { ReactNode } from "react";

const TONES = {
  error: "bg-red-100 text-red-800",
  info: "bg-mist text-sky-800",
};

export function FormBanner({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <p role="alert" className={`rounded-xl px-3.5 py-3 text-sm font-medium ${TONES[tone]}`}>
      {children}
    </p>
  );
}
