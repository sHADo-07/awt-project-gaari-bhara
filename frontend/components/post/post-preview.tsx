import { Badge } from "@/components/ui/badge";
import { Photo } from "@/components/ui/photo";
import { taka } from "@/lib/format";
import type { PostType } from "@/lib/types";
import type { PostValues } from "./post-schema";

type Props = {
  postType: PostType;
  values: PostValues;
  category?: string;
  district?: string;
  photo?: string;
};

export function PostPreview({ postType, values, category, district, photo }: Props) {
  const price = /^\d+$/.test(values.pricePerDay) ? Number(values.pricePerDay) * 100 : null;

  return (
    <aside aria-label="Live preview" className="flex flex-col gap-4 lg:sticky lg:top-6">
      <p className="text-[13px] font-bold tracking-widest text-muted">LIVE PREVIEW</p>
      <div className="overflow-hidden rounded-[20px] border border-line bg-white">
        <Photo src={photo} alt="" className="h-42" />
        <div className="flex flex-col gap-1.5 p-4.5">
          <div className="flex gap-1.5">
            <Badge status={postType} />
            <Badge status="OPEN" />
          </div>
          <b className="break-words text-[17px]">{values.title || "Your title"}</b>
          <span className="text-[13px] text-muted">
            {[district ?? "District", values.areaNote, category, values.year]
              .filter(Boolean)
              .join(" · ")}
          </span>
          <span className="mt-1.5">
            <b className="text-xl">{taka(price)}</b>
            {price !== null && <span className="text-[13px] text-muted"> /day</span>}
          </span>
        </div>
      </div>
      <div className="rounded-[20px] bg-navy p-5 text-white">
        <b className="font-display text-lg">Photos</b>
        <p className="mt-1.5 text-[13px] text-slate-300">
          Up to 5 photos · JPG, PNG or WEBP · 5 MB each. You add them in the next step.
        </p>
      </div>
    </aside>
  );
}
