import { Badge } from "@/components/ui/badge";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { shortDate } from "@/lib/format";
import type { User } from "@/lib/types";
import { restoreUser, suspendUser } from "./actions";

type Props = { users: User[]; adminId: string };

export function UserTable({ users, adminId }: Props) {
  return (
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
          {users.map((user) => (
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
                {user.id === adminId && <span className="text-muted">You</span>}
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
  );
}
