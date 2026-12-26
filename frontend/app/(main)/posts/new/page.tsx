import type { Metadata } from "next";
import { createPost } from "@/components/post/actions";
import { PostForm } from "@/components/post/post-form";
import { PostSteps } from "@/components/post/post-steps";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import type { Category, District } from "@/lib/types";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  const [user, categories, districts] = await Promise.all([
    requireUser("OWNER", "RENTER"),
    api<Category[]>("/categories", { revalidate: 3600 }),
    api<District[]>("/districts", { revalidate: 3600 }),
  ]);
  const isOwner = user.role === "OWNER";

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 lg:pb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold">New post</h1>
          <p className="mt-1.5 text-[15px] text-muted">
            {isOwner
              ? "You are an owner, so this post is an "
              : "You are a renter, so this post is a "}
            <b className="text-ocean">{isOwner ? "OFFER" : "REQUEST"}</b>.
          </p>
        </div>
        <PostSteps current="details" />
      </div>
      <PostForm
        postType={isOwner ? "OFFER" : "REQUEST"}
        categories={categories}
        districts={districts}
        submitLabel="Publish and add photos"
        action={createPost}
      />
    </main>
  );
}
