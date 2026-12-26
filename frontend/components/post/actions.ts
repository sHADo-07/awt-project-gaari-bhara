"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { toFormError, type FormResult } from "@/lib/form-result";
import type { PostDetail, PostImage } from "@/lib/types";
import { POST_FIELDS, toApiBody, type PostValues } from "./post-schema";

export async function createPost(values: PostValues): Promise<FormResult> {
  const user = await requireUser("OWNER", "RENTER");
  try {
    const post = await api<PostDetail>("/posts", {
      method: "POST",
      body: { ...toApiBody(values), postType: user.role === "OWNER" ? "OFFER" : "REQUEST" },
    });
    revalidatePath("/", "layout");
    return {
      ok: true,
      message: "Your post is live",
      redirectTo: `/posts/${post.id}/edit?step=photos`,
    };
  } catch (error) {
    return toFormError(error, POST_FIELDS);
  }
}

export async function updatePost(id: string, values: PostValues): Promise<FormResult> {
  try {
    await api<PostDetail>(`/posts/${id}`, { method: "PATCH", body: toApiBody(values) });
    revalidatePath("/", "layout");
    return { ok: true, message: "Changes saved", redirectTo: `/posts/${id}` };
  } catch (error) {
    return toFormError(error, POST_FIELDS);
  }
}

export async function closePost(id: string): Promise<FormResult> {
  try {
    await api(`/posts/${id}/close`, { method: "PATCH" });
    revalidatePath("/", "layout");
    return { ok: true, message: "Post closed" };
  } catch (error) {
    return toFormError(error);
  }
}

export async function uploadPhoto(postId: string, form: FormData): Promise<FormResult> {
  try {
    await api<PostImage[]>(`/posts/${postId}/images`, { method: "POST", body: form });
    revalidatePath("/", "layout");
    return { ok: true, message: "Photo added" };
  } catch (error) {
    return toFormError(error);
  }
}

export async function removePhoto(postId: string, imageId: string): Promise<FormResult> {
  try {
    await api(`/posts/${postId}/images/${imageId}`, { method: "DELETE" });
    revalidatePath("/", "layout");
    return { ok: true, message: "Photo removed" };
  } catch (error) {
    return toFormError(error);
  }
}
