import Link from "next/link";
import { Logo } from "@/components/logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Feed", href: "/" },
      { label: "Offer a vehicle", href: "/posts/new" },
      { label: "Post a request", href: "/posts/new" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create account", href: "/register" },
      { label: "Dashboard", href: "/dashboard" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t-4 border-brand bg-navy text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-[2fr_1fr_1fr_1.4fr]">
        <div className="space-y-3.5">
          <Logo onDark />
          <p className="max-w-sm text-sm leading-relaxed">
            Rent a car, bike or microbus from people near you. Every post shows if the vehicle is
            free, and no one can book the same days twice.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col gap-1 text-sm">
            <h2 className="mb-1.5 text-[13px] font-bold uppercase tracking-wider text-white">
              {column.title}
            </h2>
            {column.links.map((link) => (
              <Link key={link.label} href={link.href} className="py-1 hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
        ))}

        <div className="space-y-2.5 text-sm">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-white">
            Safe renting
          </h2>
          <p>Phone numbers stay hidden until both sides confirm a rent.</p>
          <p>Payment is agreed and made outside the app.</p>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 border-t border-slate-700 px-4 py-5 text-[13px] text-slate-400 sm:px-8">
        <span>© 2026 Gaari Bhara</span>
        <span>Team 07 · CSC4161 · AIUB</span>
      </div>
    </footer>
  );
}
