import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonStyle } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/states";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { shortDate } from "@/lib/format";
import { readPage, readParam, toQuery, withQuery } from "@/lib/query";
import type { Page, User } from "@/lib/types";
import { restoreUser, suspendUser } from "./actions";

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
          <div className="overflow-x-auto rounded-[20px] border border-line bg-white">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line bg-slate-50 text-xs text-muted">
                <tr>
                  {["User", "Phone", "Role", "Joined", "Status"].map((heading) => (
                    <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                      {heading}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.items.map((user) => (
                  <tr key={user.id}>
                    <th scope="row" className="px-4 py-3">
                      <span className="block font-bold">{user.fullName}</span>
                      <span className="text-xs font-normal text-muted">{user.email}</span>
                    </th>
                    <td className="whitespace-nowrap px-4">{user.phone}</td>
                    <td className="px-4 capitalize">{user.role.toLowerCase()}</td>
                    <td className="whitespace-nowrap px-4">{shortDate(user.createdAt)}</td>
                    <td className="px-4">
                      <Badge status={user.status} />
                    </td>
                    <td className="px-4 text-right">
                      {user.id === admin.id && <span className="text-muted">You</span>}
                      {user.role !== "ADMIN" && user.status === "ACTIVE" && (
                        <ConfirmButton
                          label="Suspend"
                          variant="danger"
                          title={`Suspend ${user.fullName}?`}
                          text="They are logged out at once and cannot log in until you restore them."
                          action={suspendUser.bind(null, user.id)}
                        />
                      )}
                      {user.role !== "ADMIN" && user.status === "SUSPENDED" && (
                        <ConfirmButton
                          label="Restore"
                          variant="dark"
                          title={`Restore ${user.fullName}?`}
                          text="They can log in and use the site again."
                          action={restoreUser.bind(null, user.id)}
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
