import { requireUser } from "@/lib/auth";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  await requireUser("OWNER", "RENTER");
  return children;
}
