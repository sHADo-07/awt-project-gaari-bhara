"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Message } from "@/lib/types";
import { markRead } from "./actions";

const POLL_EVERY = 3000;
const PAGE_SIZE = 100;

function merge(current: Message[], added: Message[]) {
  const known = new Set(current.map((message) => message.id));
  const fresh = added.filter((message) => !known.has(message.id));
  if (fresh.length === 0) return current;
  return [...current, ...fresh].sort((a, b) => Number(a.id) - Number(b.id));
}

/** Keeps the messages of one chat up to date by asking for new ones every 3 seconds. */
export function useMessages(chatId: string, userId: string, initial: Message[]) {
  const [messages, setMessages] = useState(initial);
  const [problem, setProblem] = useState<string>();
  const [hasOlder, setHasOlder] = useState(initial.length === PAGE_SIZE);
  const newest = messages.at(-1)?.id;
  const newestFromOther = messages.findLast((message) => message.sender_id !== userId)?.id;
  const newestRef = useRef(newest);

  useEffect(() => {
    newestRef.current = newest;
  }, [newest]);

  const load = useCallback(
    async (query: string) => {
      const response = await fetch(`/api/chats/${chatId}/messages?${query}`);
      if (response.status === 401) throw new Error("Your session has ended. Please log in again.");
      if (!response.ok) throw new Error("New messages cannot be loaded right now. Trying again…");
      return (await response.json()) as Message[];
    },
    [chatId],
  );

  useEffect(() => {
    let isActive = true;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      if (document.visibilityState === "visible") {
        try {
          const fresh = await load(newestRef.current ? `after=${newestRef.current}` : "");
          if (!isActive) return;
          setMessages((current) => merge(current, fresh));
          setProblem(undefined);
        } catch (error) {
          if (!isActive) return;
          setProblem(
            error instanceof TypeError
              ? "You are offline. Trying again…"
              : (error as Error).message,
          );
        }
      }
      timer = setTimeout(poll, POLL_EVERY);
    }

    timer = setTimeout(poll, POLL_EVERY);
    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [load]);

  useEffect(() => {
    if (newestFromOther) markRead(chatId, newestFromOther).catch(() => undefined);
  }, [chatId, newestFromOther]);

  async function loadOlder() {
    try {
      const older = await load(`before=${messages[0].id}`);
      setMessages((current) => merge(current, older));
      setHasOlder(older.length === PAGE_SIZE);
    } catch (error) {
      setProblem((error as Error).message);
    }
  }

  const add = (message: Message) => setMessages((current) => merge(current, [message]));

  return { messages, problem, hasOlder, loadOlder, add };
}
