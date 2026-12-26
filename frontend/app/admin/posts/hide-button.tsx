"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormBanner } from "@/components/form-banner";
import { Button } from "@/components/ui/button";
import { TextAreaField } from "@/components/ui/field";
import { showFormErrors } from "@/lib/show-form-errors";
import { hidePost } from "./actions";

const schema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Write a reason. The author can see it.")
    .max(300, "Use 300 characters at most"),
});

type Values = z.infer<typeof schema>;

type Props = { post: { id: string; title: string } };

function HideForm({ post, onClose }: Props & { onClose: () => void }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { reason: "" } });

  async function onSubmit({ reason }: Values) {
    const result = await hidePost(post.id, reason);
    if (!result.ok) return showFormErrors(result, setError);
    onClose();
    toast.success(result.message);
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-bold">Hide this post?</h2>
      <p className="text-sm text-muted">
        “{post.title}” leaves the feed and its link stops working. The author sees your reason. Its
        rent status does not change.
      </p>
      {errors.root?.message && <FormBanner tone="error">{errors.root.message}</FormBanner>}
      <TextAreaField
        id={`reason-${post.id}`}
        label="Reason"
        rows={3}
        hint="Up to 300 characters"
        error={errors.reason?.message}
        {...register("reason")}
      />
      <div className="flex justify-end gap-2.5">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="dark" size="sm" disabled={isSubmitting}>
          {isSubmitting ? "Hiding…" : "Hide post"}
        </Button>
      </div>
    </form>
  );
}

export function HideButton({ post }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => dialog.current?.showModal()}>
        Hide
      </Button>
      <dialog
        ref={dialog}
        aria-label="Hide this post?"
        className="m-auto w-[min(92vw,460px)] rounded-3xl p-6 text-left text-navy backdrop:bg-navy/50"
      >
        <HideForm post={post} onClose={() => dialog.current?.close()} />
      </dialog>
    </>
  );
}
