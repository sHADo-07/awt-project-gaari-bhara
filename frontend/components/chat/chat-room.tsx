"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { FormBanner } from "@/components/form-banner";
import { clockTime, dayOf } from "@/lib/format";
import type { Message } from "@/lib/types";
import { sendMessage } from "./actions";
import { chatDay } from "./chat-time";
import { useMessages } from "./use-messages";

const MAX_LENGTH = 2000;

type Props = { chatId: string; userId: string; initial: Message[]; otherName: string };

function Bubble({ message, isMine }: { message: Message; isMine: boolean }) {
  return (
    <li className={`flex flex-col gap-1 ${isMine ? "items-end" : "items-start"}`}>
      <p
        className={`max-w-[min(85%,440px)] whitespace-pre-line break-words px-4 py-3 text-[15px] ${
          isMine
            ? "rounded-[18px_18px_4px_18px] bg-brand"
            : "rounded-[18px_18px_18px_4px] border border-line bg-white"
        }`}
      >
        <span className="sr-only">{isMine ? "You: " : ""}</span>
        {message.body}
      </p>
      <time dateTime={message.created_at} className="text-[11px] text-muted">
        {clockTime(message.created_at)}
      </time>
    </li>
  );
}

export function ChatRoom({ chatId, userId, initial, otherName }: Props) {
  const { messages, problem, hasOlder, loadOlder, add } = useMessages(chatId, userId, initial);
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [isSending, setIsSending] = useState(false);
  const clientId = useRef<string>(undefined);
  const list = useRef<HTMLDivElement>(null);
  const newest = messages.at(-1)?.id;

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [newest]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!body || isSending) return;

    // The same id is used again after a failed try, so a message is never saved twice.
    clientId.current ??= crypto.randomUUID?.();
    setIsSending(true);
    setError(undefined);
    const result = await sendMessage(chatId, body, clientId.current).catch(() => null);
    setIsSending(false);

    if (!result?.ok) {
      setError(result?.error ?? "Your message was not sent. Please try again.");
      return;
    }
    clientId.current = undefined;
    setText("");
    add(result.message);
  }

  return (
    <>
      <div
        ref={list}
        role="log"
        aria-label={`Messages with ${otherName}`}
        tabIndex={0}
        className="flex h-[55vh] min-h-80 flex-1 flex-col gap-3 overflow-y-auto bg-[#f8fbfe] px-4 py-6 sm:px-5.5"
      >
        {hasOlder && (
          <button
            type="button"
            onClick={loadOlder}
            className="cursor-pointer self-center text-sm font-semibold text-ocean underline"
          >
            Show older messages
          </button>
        )}
        {messages.length === 0 && (
          <p className="m-auto max-w-xs text-center text-sm text-muted">
            No messages yet. Say hello and ask about the days and the price.
          </p>
        )}
        <ol className="flex flex-col gap-3">
          {messages.map((message, index) => {
            const isNewDay =
              index === 0 || dayOf(messages[index - 1].created_at) !== dayOf(message.created_at);
            return (
              <Fragment key={message.id}>
                {isNewDay && (
                  <li className="self-center rounded-full bg-slate-200 px-3 py-1 text-xs text-muted">
                    {chatDay(message.created_at)}
                  </li>
                )}
                <Bubble message={message} isMine={message.sender_id === userId} />
              </Fragment>
            );
          })}
        </ol>
      </div>

      {(error ?? problem) && (
        <div className="px-4 pt-3">
          <FormBanner tone="error">{error ?? problem}</FormBanner>
        </div>
      )}
      <form onSubmit={send} className="flex gap-2.5 border-t border-line px-4 py-3.5">
        <input
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            clientId.current = undefined;
          }}
          maxLength={MAX_LENGTH}
          autoComplete="off"
          aria-label="Message"
          placeholder="Write a message…"
          className="min-h-12.5 min-w-0 flex-1 rounded-[14px] border border-slate-300 px-4 text-[15px]"
        />
        <button
          aria-label="Send"
          disabled={isSending || !text.trim()}
          className="flex size-12.5 shrink-0 cursor-pointer items-center justify-center rounded-[14px] bg-brand hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />
          </svg>
        </button>
      </form>
    </>
  );
}
