import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { api } from "@/lib/api";
import type { Conversation } from "@/lib/types";
import { chatTime } from "./chat-time";
import { UnreadCount } from "./unread-count";

const SHOWN = 4;

/** The newest chats, for the dashboard. */
export async function RecentChats() {
  const chats = await api<Conversation[]>("/conversations");

  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-navy p-5 text-white sm:p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-[22px] font-bold">Recent chats</h2>
        <Link href="/chats" className="text-sm font-semibold text-sky-300">
          Inbox
        </Link>
      </div>
      {chats.length === 0 && (
        <p className="rounded-2xl bg-white/10 p-4 text-sm text-slate-300">
          No chats yet. Open a post and write to its author.
        </p>
      )}
      {chats.slice(0, SHOWN).map((chat) => (
        <Link
          key={chat.id}
          href={`/chats/${chat.id}`}
          className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 hover:bg-white/15"
        >
          <Avatar name={chat.other.fullName} />
          <span className="min-w-0 flex-1">
            <b className="block truncate text-sm">{chat.other.fullName}</b>
            <span className="block truncate text-[13px] text-slate-300">
              {chat.last_message?.body}
            </span>
          </span>
          <span className="flex flex-col items-end gap-1 text-xs text-sky-300">
            {chat.last_message && chatTime(chat.last_message.created_at)}
            <UnreadCount count={chat.unread_count} />
          </span>
        </Link>
      ))}
    </section>
  );
}
