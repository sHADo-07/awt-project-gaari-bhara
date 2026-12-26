import type { Metadata } from "next";
import { Avatar } from "@/components/ui/avatar";
import { requireUser } from "@/lib/auth";
import { capitalize, fullDate } from "@/lib/format";
import { PasswordForm } from "./password-form";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "My profile" };

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8 lg:pb-16">
      <h1 className="font-display text-4xl font-bold">My profile</h1>
      <div className="flex flex-wrap items-center gap-4 rounded-3xl bg-mist p-5">
        <Avatar name={user.fullName} />
        <p>
          <b className="block">{user.fullName}</b>
          <span className="text-sm text-muted">
            {user.email} · {capitalize(user.role)} since {fullDate(user.createdAt)}
          </span>
        </p>
      </div>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <ProfileForm user={user} />
        <PasswordForm />
      </div>
    </main>
  );
}
