import { initials } from "@/lib/format";

export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-[13px] font-bold text-sky-300"
    >
      {initials(name)}
    </span>
  );
}
