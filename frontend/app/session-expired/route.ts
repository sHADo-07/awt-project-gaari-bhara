import { redirect } from "next/navigation";
import { deleteToken } from "@/lib/session";

export async function GET() {
  await deleteToken();
  redirect("/login?expired=1");
}
