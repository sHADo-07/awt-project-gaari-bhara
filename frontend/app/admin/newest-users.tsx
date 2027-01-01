import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { shortDate } from "@/lib/format";
import type { User } from "@/lib/types";

export function NewestUsers({ users }: { users: User[] }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="font-display text-xl font-bold">Newest users</h2>
        <Link href="/admin/users" className="text-sm font-semibold text-ocean">
          All users →
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="border-b border-line text-xs text-muted">
            <tr>
              {["Name", "Email", "Role", "Joined", "Status"].map((heading) => (
                <th key={heading} scope="col" className="px-3 py-2.5 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id}>
                <th scope="row" className="px-3 py-3 font-semibold">
                  {user.fullName}
                </th>
                <td className="px-3">{user.email}</td>
                <td className="px-3 capitalize">{user.role.toLowerCase()}</td>
                <td className="px-3">{shortDate(user.createdAt)}</td>
                <td className="px-3">
                  <Badge status={user.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
