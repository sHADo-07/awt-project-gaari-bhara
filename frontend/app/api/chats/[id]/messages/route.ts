import type { NextRequest } from "next/server";
import { api, ApiError } from "@/lib/api";
import { toQuery } from "@/lib/query";
import type { Message } from "@/lib/types";

// The browser cannot read the token cookie, so it asks this route for new messages.
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/chats/[id]/messages">,
) {
  const { id } = await params;
  const search = request.nextUrl.searchParams;
  const query = toQuery({
    conversation_id: id,
    after: search.get("after") ?? undefined,
    before: search.get("before") ?? undefined,
  });

  try {
    return Response.json(await api<Message[]>(`/messages?${query}`));
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return Response.json({ message: error.message }, { status: error.status });
  }
}
