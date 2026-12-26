"use client";

import { useState } from "react";
import { Photo } from "@/components/ui/photo";
import type { PostImage } from "@/lib/types";

export function Gallery({ images, title }: { images: PostImage[]; title: string }) {
  const [selected, setSelected] = useState(0);
  const main = images[selected];

  return (
    <div className="flex flex-col gap-2.5">
      <Photo
        src={main?.url}
        alt={main ? `${title}, photo ${selected + 1}` : "No photo yet"}
        className="aspect-video rounded-[20px]"
        sizes="(min-width: 1024px) 820px, 100vw"
      />
      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-2.5">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className="block w-full cursor-pointer overflow-hidden rounded-[14px] border-2 border-transparent aria-pressed:border-brand"
              >
                <Photo src={image.url} alt="" className="aspect-[4/3]" sizes="160px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
