import { ApiError } from "@/lib/api";

export type FormResult =
  | { ok: true; message: string; redirectTo?: string }
  | { ok: false; message?: string; fieldErrors: Record<string, string> };

// Turns an API error into messages the form can show.
// "phone must be ..." goes under the phone field, everything else goes in the banner.
export function toFormError(error: unknown, fields: string[] = []): FormResult {
  if (!(error instanceof ApiError)) throw error;

  const fieldErrors: Record<string, string> = {};
  const general: string[] = [];

  for (const message of error.messages) {
    const field = fields.find((name) =>
      error.status === 409
        ? message.toLowerCase().includes(name.toLowerCase())
        : error.status === 400 && message.startsWith(`${name} `),
    );
    if (field) fieldErrors[field] ??= message;
    else general.push(message);
  }

  return { ok: false, message: general[0], fieldErrors };
}
