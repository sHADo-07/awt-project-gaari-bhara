import "server-only";
import { getToken } from "@/lib/session";

const API_URL = process.env.API_URL ?? "http://localhost:5000";

type Options = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  revalidate?: number;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    public messages: string[],
  ) {
    super(messages[0]);
  }
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const { method = "GET", body, revalidate } = options;
  const isForm = body instanceof FormData;
  const headers: Record<string, string> = {};

  if (body && !isForm) headers["Content-Type"] = "application/json";
  if (revalidate === undefined) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
      ...(revalidate === undefined ? { cache: "no-store" } : { next: { revalidate } }),
    });
  } catch {
    throw new ApiError(503, ["Cannot reach the server. Please try again in a moment."]);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.message ?? "Something went wrong. Please try again.";
    throw new ApiError(response.status, [message].flat());
  }
  return data as T;
}

// The parts of this project are joined one by one. If the API does not have
// a route yet, the page still opens and shows the fallback.
export async function apiOr<T>(fallback: T, path: string): Promise<T> {
  try {
    return await api<T>(path);
  } catch (error) {
    const noSuchRoute =
      error instanceof ApiError && error.status === 404 && error.message.startsWith("Cannot GET");
    if (noSuchRoute) return fallback;
    throw error;
  }
}
