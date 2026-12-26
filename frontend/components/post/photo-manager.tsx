"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { FormBanner } from "@/components/form-banner";
import { Button, buttonStyle } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Photo } from "@/components/ui/photo";
import type { PostImage } from "@/lib/types";
import { removePhoto, uploadPhoto } from "./actions";

const MAX_PHOTOS = 5;
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

function checkFiles(files: File[], free: number) {
  if (files.length > free) {
    return `You can add ${free} more. A post has ${MAX_PHOTOS} photos at most.`;
  }
  const wrongType = files.find((file) => !TYPES.includes(file.type));
  if (wrongType) return `${wrongType.name} is not a JPG, PNG or WEBP photo.`;
  const tooBig = files.find((file) => file.size > MAX_BYTES);
  if (tooBig) return `${tooBig.name} is larger than 5 MB.`;
}

export function PhotoManager({ postId, images }: { postId: string; images: PostImage[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [progress, setProgress] = useState<string>();
  const free = MAX_PHOTOS - images.length;

  async function upload(files: File[]) {
    const problem = checkFiles(files, free);
    setError(problem);
    if (problem || files.length === 0) return;

    for (const [index, file] of files.entries()) {
      setProgress(`Uploading ${index + 1} of ${files.length}…`);
      const form = new FormData();
      form.append("images", file);
      const result = await uploadPhoto(postId, form).catch(() => null);
      if (!result?.ok) {
        setError(result?.message ?? "The photo could not be sent. Please try again.");
        setProgress(undefined);
        return;
      }
    }
    setProgress(undefined);
    toast.success(files.length === 1 ? "Photo added" : `${files.length} photos added`);
  }

  return (
    <section className="flex flex-col gap-5 rounded-[22px] border border-line bg-white p-5 sm:p-6.5">
      <div>
        <h2 className="font-display text-xl font-bold">Photos</h2>
        <p className="mt-1 text-sm text-muted">
          {images.length} of {MAX_PHOTOS} · JPG, PNG or WEBP · 5 MB each. The first photo is the
          cover.
        </p>
      </div>

      {error && <FormBanner tone="error">{error}</FormBanner>}

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {images.map((image, index) => (
          <li key={image.id} className="flex flex-col gap-2">
            <Photo
              src={image.url}
              alt={`Photo ${index + 1}`}
              className="aspect-[4/3] rounded-[14px]"
              sizes="240px"
            />
            <ConfirmButton
              label="Remove"
              variant="danger"
              title="Remove this photo?"
              text="You can upload it again later."
              action={removePhoto.bind(null, postId, image.id)}
            />
          </li>
        ))}
        {free > 0 && (
          <li>
            <button
              type="button"
              disabled={Boolean(progress)}
              onClick={() => input.current?.click()}
              className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center rounded-[14px] border-2 border-dashed border-sky-400 bg-sky-50 text-sm font-semibold text-ocean hover:bg-mist disabled:cursor-wait"
            >
              {progress ?? "+ Add photos"}
            </button>
          </li>
        )}
      </ul>

      <input
        ref={input}
        type="file"
        aria-label="Choose photos"
        accept={TYPES.join(",")}
        multiple
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          upload(files);
        }}
      />

      <div className="flex justify-end gap-3">
        {images.length === 0 && (
          <Button variant="outline" onClick={() => input.current?.click()}>
            Choose photos
          </Button>
        )}
        <Link href={`/posts/${postId}`} className={buttonStyle()}>
          Done, show my post
        </Link>
      </div>
    </section>
  );
}
