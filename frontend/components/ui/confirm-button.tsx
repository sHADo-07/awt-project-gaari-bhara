"use client";

import { useRef, useTransition } from "react";
import { toast } from "sonner";
import { Button, type ButtonVariant } from "@/components/ui/button";
import type { FormResult } from "@/lib/form-result";

type Props = {
  label: string;
  variant: ButtonVariant;
  title: string;
  text: string;
  action: () => Promise<FormResult>;
};

export function ConfirmButton({ label, variant, title, text, action }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();

  function run() {
    startTransition(async () => {
      const result = await action();
      dialog.current?.close();
      if (result.ok) toast.success(result.message);
      else toast.error(result.message ?? "Something went wrong. Please try again.");
    });
  }

  return (
    <>
      <Button variant={variant} size="sm" onClick={() => dialog.current?.showModal()}>
        {label}
      </Button>
      <dialog
        ref={dialog}
        aria-label={title}
        className="m-auto w-[min(92vw,420px)] rounded-3xl p-6 text-left text-navy backdrop:bg-navy/50"
      >
        <h2 className="font-display text-xl font-bold">{title}</h2>
        <p className="mt-2 text-sm text-muted">{text}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="outline" size="sm" onClick={() => dialog.current?.close()}>
            Cancel
          </Button>
          <Button variant="dark" size="sm" disabled={isPending} onClick={run}>
            {isPending ? "Please wait…" : label}
          </Button>
        </div>
      </dialog>
    </>
  );
}
