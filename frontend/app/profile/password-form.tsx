"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormBanner } from "@/components/form-banner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { showFormErrors } from "@/lib/show-form-errors";
import { passwordSchema, type PasswordValues } from "@/lib/validation";
import { changePassword } from "./actions";

export function PasswordForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  async function onSubmit(values: PasswordValues) {
    const result = await changePassword(values);
    if (!result.ok) return showFormErrors(result, setError);
    toast.success(result.message);
    router.push(result.redirectTo ?? "/login");
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4.5 rounded-3xl border border-line bg-white p-6"
    >
      <h2 className="font-display text-xl font-bold">Change password</h2>
      {errors.root?.message && <FormBanner tone="error">{errors.root.message}</FormBanner>}
      <Field
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register("currentPassword")}
      />
      <Field
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="8–64 characters, one letter and one number"
        error={errors.newPassword?.message}
        {...register("newPassword")}
      />
      <Field
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <Button type="submit" variant="dark" className="self-start" disabled={isSubmitting}>
        {isSubmitting ? "Changing…" : "Change password"}
      </Button>
    </form>
  );
}
