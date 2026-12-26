import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatRoom } from "@/components/chat/chat-room";
import { RentWith } from "@/components/rent/rent-with";
import { Avatar } from "@/components/ui/avatar";
import { Photo } from "@/components/ui/photo";
import { api, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { capitalize, taka } from "@/lib/format";
import type { Conversation, Message, PostCard } from "@/lib/types";

export const metadata: Metadata = { title: "Chat" };

async function loadChat(id: string) {
  try {
    return await Promise.all([
      api<Conversation>(`/conversations/${id}`),
      api<Message[]>(`/messages?conversation_id=${id}`),
    ]);
  } catch (error) {
    if (error instanceof ApiError && [400, 404].includes(error.status)) notFound();
    throw error;
  }
}

function PostSummary({ post }: { post: PostCard }) {
  const content = (
    <>
      <Photo src={post.image} alt="" className="h-36" />
      <div className="px-4.5 py-4">
        <span className="text-xs text-muted">Chat about</span>
        <b className="block">{post.title}</b>
        <span className="text-sm text-muted">
          {[
            post.pricePerDay === null ? taka(null) : `${taka(post.pricePerDay)}/day`,
            post.district,
            post.areaNote,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
    </>
  );
  const style = "block overflow-hidden rounded-[22px] border border-line bg-white";

  if (post.status === "HIDDEN") return <div className={style}>{content}</div>;
  return (
    <Link href={`/posts/${post.id}`} className={`${style} hover:shadow-lg`}>
      {content}
    </Link>
  );
}

export default async function ChatPage({ params }: PageProps<"/chats/[id]">) {
  const { id } = await params;
  const [user, [chat, messages]] = await Promise.all([requireUser(), loadChat(id)]);

  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 content-start gap-6 px-4 py-7 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:pb-14">
      <section className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-line bg-white">
        <div className="flex items-center gap-3.5 border-b border-line px-4 py-4 sm:px-5.5">
          <Link
            href="/chats"
            aria-label="Back to inbox"
            className="flex size-11 items-center justify-center rounded-xl border border-line text-xl hover:bg-mist"
          >
            ←
          </Link>
          <Avatar name={chat.other.fullName} />
          <h1>
            <b className="block">{chat.other.fullName}</b>
            <span className="block text-[13px] text-muted">{capitalize(chat.other.role)}</span>
          </h1>
        </div>
        <ChatRoom
          key={chat.id}
          chatId={chat.id}
          userId={user.id}
          initial={messages}
          otherName={chat.other.fullName}
        />
      </section>

      <aside className="flex flex-col gap-4">
        <PostSummary post={chat.post} />
        <RentWith postId={chat.post.id} person={chat.other} />
        <p className="rounded-2xl bg-mist px-4 py-3.5 text-[13px] text-sky-900">
          Never pay before you see the vehicle. Payment happens outside Gaari Bhara.
        </p>
      </aside>
    </main>
  );
}
