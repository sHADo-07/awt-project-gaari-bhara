import Link from "next/link";
import { logout } from "@/app/(auth)/actions";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { Avatar } from "@/components/ui/avatar";
import { buttonStyle } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";

export async function Header() {
  const user = await getCurrentUser().catch(() => null);

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3.5 sm:px-8">
        <Logo />
        {user?.role === "ADMIN" && (
          <span className="rounded-lg bg-navy px-2.5 py-1 text-[11px] font-bold tracking-wider text-sky-300">
            ADMIN
          </span>
        )}
        <NavLinks role={user?.role} />

        {user ? (
          <div className="ml-auto flex items-center gap-3 lg:ml-0">
            {user.role !== "ADMIN" && (
              <span className="hidden sm:block">
                <Link href="/posts/new" className={buttonStyle("primary", "sm")}>
                  + New post
                </Link>
              </span>
            )}
            <Link
              href="/profile"
              aria-label="My profile"
              className="flex items-center gap-3 rounded-full hover:underline"
            >
              <Avatar name={user.fullName} />
              <span className="hidden text-sm font-medium md:block">{user.fullName}</span>
            </Link>
            <form action={logout}>
              <button className="cursor-pointer py-2 text-[13px] text-muted underline hover:text-navy">
                Log out
              </button>
            </form>
          </div>
        ) : (
          <div className="ml-auto flex items-center gap-1 sm:gap-2.5 lg:ml-0">
            <Link href="/login" className="px-3 py-2.5 text-sm font-semibold">
              Log in
            </Link>
            <Link href="/register" className={buttonStyle("primary", "sm")}>
              <span className="sm:hidden">Sign up</span>
              <span className="hidden sm:inline">Create account</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
