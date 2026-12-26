import Link from "next/link";

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link href="/" aria-label="Gaari Bhara home" className="flex items-center gap-2.5">
      <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
        <rect width="38" height="38" rx="11" fill="#00BFFF" />
        <circle cx="19" cy="19" r="10.5" fill="none" stroke="#0B1B3A" strokeWidth="3" />
        <circle cx="19" cy="19" r="3.2" fill="#0B1B3A" />
        <path d="M19 8.5v7.3M19 22.2v7.3M8.5 19h7.3M22.2 19h7.3" stroke="#0B1B3A" strokeWidth="2" />
      </svg>
      <span
        className={`font-display text-[22px] font-bold tracking-tight ${onDark ? "text-white" : "text-navy"}`}
      >
        Gaari<span className={onDark ? "text-sky-400" : "text-sky-600"}>Bhara</span>
      </span>
    </Link>
  );
}
