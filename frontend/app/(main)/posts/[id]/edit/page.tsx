import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormBanner } from "@/components/form-banner";
import { updatePost } from "@/components/post/actions";
import { PhotoManager } from "@/components/post/photo-manager";
import { PostForm } from "@/components/post/post-form";
import { PostSteps } from "@/components/post/post-steps";
import { api, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import type { Category, District, PostDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Edit post" };

async function getMyPost(id: string, userId: string) {
  try {
    const post = await api<PostDetail>(`/posts/${id}`);
    if (post.author.id !== userId) notFound();
    return post;
  } catch (error) {
    if (error instanceof ApiError && [400, 404].includes(error.status)) notFound();
    throw error;
  }
}

function lockReason({ status, rentStatus }: PostDetail) {
  if (status === "CLOSED") return "This post is closed, so it cannot be changed.";
  if (rentStatus !== "OPEN")
    return "This post has an active rent. You can edit it when the rent ends.";
}

export default async function EditPostPage({
  params,
  searchParams,
}: PageProps<"/posts/[id]/edit">) {
  const [{ id }, { step }, user] = await Promise.all([params, searchParams, requireUser()]);
  const [post, categories, districts] = await Promise.all([
    getMyPost(id, user.id),
    api<Category[]>("/categories", { revalidate: 3600 }),
    api<District[]>("/districts", { revalidate: 3600 }),
  ]);
  const showsPhotos = step === "photos";
  const locked = showsPhotos && post.status === "ACTIVE" ? undefined : lockReason(post);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 lg:pb-16">
      <Link href="/my-posts" className="text-sm font-semibold text-ocean">
        ← My posts
      </Link>
      <div className="mb-6 mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold">Edit post</h1>
          <p className="wrap-anywhere mt-1.5 text-[15px] text-muted">{post.title}</p>
        </div>
        <PostSteps current={showsPhotos ? "photos" : "details"} postId={post.id} />
      </div>

      {locked && <FormBanner tone="info">{locked}</FormBanner>}
      {!locked && showsPhotos && <PhotoManager postId={post.id} images={post.images} />}
      {!locked && !showsPhotos && (
        <PostForm
          postType={post.postType}
          categories={categories}
          districts={districts}
          post={post}
          submitLabel="Save changes"
          action={updatePost.bind(null, post.id)}
        />
      )}
    </main>
  );
}
