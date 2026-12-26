"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { Conversation, Message } from "@/lib/types";

export type OpenChatState = { error?: string };

export async function openChat(
  postId: string,
  personId: string | undefined,
): Promise<OpenChatState> {
  let chat: Conversation;
  try {
    chat = await api<Conversation>("/conversations", {
      method: "POST",
      body: { post_id: postId, user_id: personId },
    });
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  redirect(`/chats/${chat.id}`);
}

export type SendResult = { ok: true; message: Message } | { ok: false; error: string };

export async function sendMessage(
  chatId: string,
  text: string,
  clientId: string | undefined,
): Promise<SendResult> {
  try {
    const message = await api<Message>("/messages", {
      method: "POST",
      body: { conversation_id: chatId, body: text, client_msg_id: clientId },
    });
    return { ok: true, message };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, error: error.message };
    throw error;
  }
}

export async function markRead(chatId: string, messageId: string) {
  try {
    await api("/conversation_reads", {
      method: "POST",
      body: { conversation_id: chatId, last_read_message_id: messageId },
    });
    revalidatePath("/chats");
  } catch (error) {
    // A missed read mark is not a problem. The next message sets it again.
    if (!(error instanceof ApiError)) throw error;
  }
}
