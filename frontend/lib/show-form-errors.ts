import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { FormResult } from "@/lib/form-result";

export function showFormErrors<T extends FieldValues>(
  result: Extract<FormResult, { ok: false }>,
  setError: UseFormSetError<T>,
) {
  for (const [field, message] of Object.entries(result.fieldErrors)) {
    setError(field as Path<T>, { message }, { shouldFocus: true });
  }
  if (result.message) setError("root", { message: result.message });
}
