import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { buttonStyle } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/states";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { readPage, readParam, toQuery, withQuery } from "@/lib/query";
import type { Page, User } from "@/lib/types";
import { UserTable } from "./user-table";

export const metadata: Metadata = { title: "Users" };

const PAGE_SIZE = 10;

const FILTERS = [
  { label: "All users", params: {} },
  { label: "Renters", params: { role: "RENTER" } },
  { label: "Owners", params: { role: "OWNER" } },
  { label: "Admins", params: { role: "ADMIN" } },
  { label: "Suspended", params: { status: "SUSPENDED" } },
];

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  const params = await searchParams;

  const filter =
    FILTERS.find(
      ({ params: p }) =>
        toQuery(p) ===
        toQuery({ role: readParam(params, "role"), status: readParam(params, "status") }),
    ) ?? FILTERS[0];
  const q = readParam(params, "q")?.slice(0, 80);
  const page = readPage(params);

  const [admin, users, ...counts] = await Promise.all([
    requireUser("ADMIN"),
    api<Page<User>>(`/admin/users?${toQuery({ ...filter.params, q, page, limit: PAGE_SIZE })}`),
    ...FILTERS.map((item) =>
      api<Page<User>>(`/admin/users?${toQuery({ ...item.params, limit: 1 })}`),
    ),
  ]);

  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 content-start items-start gap-6 px-4 py-8 sm:px-8 lg:grid-cols-[260px_1fr] lg:pb-16">
      <aside className="flex flex-col gap-2.5">
        <h1 className="mb-2 font-display text-4xl font-bold">Users</h1>
        <nav aria-label="Filter users" className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
          {FILTERS.map((item, index) => (
            <Link
              key={item.label}
              href={`/admin/users?${toQuery(item.params)}`}
              aria-current={item === filter ? "true" : undefined}
              className={`flex min-h-12 items-center justify-between rounded-2xl border px-4 text-[15px] font-medium ${
                item === filter ? "border-brand bg-brand" : "border-line bg-white hover:bg-mist"
              }`}
            >
              {item.label} <b>{counts[index].meta.total}</b>
            </Link>
          ))}
        </nav>
        <p className="mt-1 rounded-2xl bg-mist p-3.5 text-[13px] text-sky-800">
          A suspended user cannot log in or use the API until restored.
        </p>
      </aside>

      <section className="flex min-w-0 flex-col gap-3.5">
        <Form action="/admin/users" className="flex gap-2.5">
          {Object.entries(filter.params).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <input
            key={q}
            type="search"
            name="q"
            defaultValue={q}
            aria-label="Search users"
            placeholder="Search name, email or phone"
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm placeholder:text-slate-500"
          />
          <button className={buttonStyle("dark", "sm")}>Search</button>
        </Form>

        {users.items.length === 0 ? (
          <EmptyState title="No users found" text="Try another name, or clear the search.">
            <Link href="/admin/users" className="mt-1 text-sm font-semibold text-ocean underline">
              Show all users
            </Link>
          </EmptyState>
        ) : (
          <UserTable users={users.items} adminId={admin.id} />
        )}

        <Pagination
          meta={users.meta}
          word="user"
          linkTo={(number) => withQuery("/admin/users", { ...filter.params, q, page: number })}
        />
      </section>
    </main>
  );
}
