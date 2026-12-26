"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { openChat, type OpenChatState } from "./actions";

type Props = { postId: string; personId?: string; label: string };

export function OpenChatForm({ postId, personId, label }: Props) {
  const [state, action, isPending] = useActionState<OpenChatState>(
    () => openChat(postId, personId),
    {},
  );

  return (
    <form action={action} className="flex flex-col gap-2">
      <Button type="submit" variant="outline" disabled={isPending}>
        {isPending ? "Opening…" : label}
      </Button>
      {state.error && (
        <p role="alert" className="text-[13px] text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
