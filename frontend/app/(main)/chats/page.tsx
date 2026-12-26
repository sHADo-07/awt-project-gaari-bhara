import type { Metadata } from "next";
import Link from "next/link";
import { chatTime } from "@/components/chat/chat-time";
import { UnreadCount } from "@/components/chat/unread-count";
import { Avatar } from "@/components/ui/avatar";
import { Photo } from "@/components/ui/photo";
import { EmptyState } from "@/components/ui/states";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import type { Conversation } from "@/lib/types";

export const metadata: Metadata = { title: "Inbox" };

function groupByPost(chats: Conversation[]) {
  const groups = new Map<string, Conversation[]>();
  for (const chat of chats) {
    groups.set(chat.post.id, [...(groups.get(chat.post.id) ?? []), chat]);
  }
  return [...groups.values()];
}

export default async function InboxPage({ searchParams }: PageProps<"/chats">) {
  const [{ filter }, user, chats] = await Promise.all([
    searchParams,
    requireUser(),
    api<Conversation[]>("/conversations"),
  ]);
  const unread = chats.filter((chat) => chat.unread_count > 0);
  const onlyUnread = filter === "unread";
  const groups = groupByPost(onlyUnread ? unread : chats);

  const tabs = [
    { label: `All ${chats.length}`, href: "/chats", isOn: !onlyUnread },
    { label: `Unread ${unread.length}`, href: "/chats?filter=unread", isOn: onlyUnread },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 lg:pb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold">Inbox</h1>
          <p className="mt-1.5 text-[15px] text-muted">
            Chats are grouped by the post they are about.
          </p>
        </div>
        <nav aria-label="Filter chats" className="flex gap-1 rounded-full bg-mist p-1 text-sm">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={tab.isOn ? "true" : undefined}
              className={`rounded-full px-4 py-2 ${
                tab.isOn ? "bg-navy font-semibold text-white" : "font-medium text-sky-800"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>

      {groups.length === 0 && (
        <EmptyState
          title={onlyUnread ? "Nothing unread" : "No chats yet"}
          text={
            onlyUnread
              ? "You have read all your messages."
              : "Open a post and press the message button to write to its author."
          }
        >
          <Link
            href={onlyUnread ? "/chats" : "/"}
            className="mt-1 text-sm font-semibold text-ocean underline"
          >
            {onlyUnread ? "Show all chats" : "Go to the feed"}
          </Link>
        </EmptyState>
      )}

      <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => (
          <section
            key={group[0].post.id}
            className="overflow-hidden rounded-3xl border border-line bg-white"
          >
            <div className="flex items-center gap-3 border-b border-line bg-sky-50 px-5 py-4">
              <Photo src={group[0].post.image} alt="" className="size-11 rounded-xl" sizes="44px" />
              <h2 className="min-w-0 flex-1">
                <span className="block text-xs text-muted">About</span>
                <b className="block truncate text-[15px]">{group[0].post.title}</b>
              </h2>
            </div>
            <ul className="divide-y divide-slate-100">
              {group.map((chat) => (
                <li key={chat.id}>
                  <Link
                    href={`/chats/${chat.id}`}
                    className="flex items-center gap-3.5 px-5 py-4 hover:bg-slate-50"
                  >
                    <Avatar name={chat.other.fullName} />
                    <span className="min-w-0 flex-1">
                      <b className="block text-[15px]">{chat.other.fullName}</b>
                      <span
                        className={`block truncate text-sm ${
                          chat.unread_count > 0 ? "font-semibold" : "text-muted"
                        }`}
                      >
                        {chat.last_message?.sender_id === user.id && "You: "}
                        {chat.last_message?.body}
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1.5 text-xs text-muted">
                      {chat.last_message && chatTime(chat.last_message.created_at)}
                      <UnreadCount count={chat.unread_count} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
