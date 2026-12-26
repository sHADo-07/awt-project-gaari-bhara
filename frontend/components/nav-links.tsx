"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/types";

type NavItem = { label: string; href: string; match: string };

const FEED: NavItem = { label: "Feed", href: "/", match: "/" };

const MEMBER: NavItem[] = [
  FEED,
  { label: "Dashboard", href: "/dashboard", match: "/dashboard" },
  { label: "My posts", href: "/my-posts", match: "/my-posts" },
  { label: "Rents", href: "/dashboard#my-rents", match: "/rents" },
  { label: "Chats", href: "/chats", match: "/chats" },
];

const ADMIN: NavItem[] = [
  { label: "Overview", href: "/admin", match: "/admin" },
  { label: "Posts", href: "/admin/posts", match: "/admin/posts" },
  { label: "Users", href: "/admin/users", match: "/admin/users" },
  FEED,
];

export function NavLinks({ role }: { role?: Role }) {
  const pathname = usePathname();
  const items = role === "ADMIN" ? ADMIN : role ? MEMBER : [FEED];

  const active = items
    .filter(
      ({ match }) => pathname === match || (match !== "/" && pathname.startsWith(`${match}/`)),
    )
    .sort((a, b) => b.match.length - a.match.length)[0];

  return (
    <nav
      aria-label="Main"
      className="order-last flex w-full justify-between gap-0.5 overflow-x-auto rounded-full bg-sky-50 p-1 lg:order-none lg:mx-auto lg:w-auto lg:gap-1"
    >
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          aria-current={item === active ? "page" : undefined}
          className={`whitespace-nowrap rounded-full px-2.5 py-2.5 text-[13px] sm:px-4 sm:text-sm transition-colors ${
            item === active ? "bg-navy font-semibold text-white" : "font-medium hover:bg-mist"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
