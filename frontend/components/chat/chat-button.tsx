import Link from "next/link";
import { buttonStyle } from "@/components/ui/button";
import type { PostType, User } from "@/lib/types";
import { OpenChatForm } from "./open-chat-form";

type Props = {
  post: { id: string; postType: PostType };
  user: User | null;
  personId?: string;
  label?: string;
};

export function ChatButton({ post, user, personId, label }: Props) {
  const text = label ?? (post.postType === "OFFER" ? "Message the owner" : "Message the renter");

  if (user?.role === "ADMIN") return null;
  if (!user) {
    return (
      <Link href={`/login?next=/posts/${post.id}`} className={buttonStyle("outline")}>
        {text}
      </Link>
    );
  }
  return <OpenChatForm postId={post.id} personId={personId} label={text} />;
}
