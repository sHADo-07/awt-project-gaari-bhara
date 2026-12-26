"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormBanner } from "@/components/form-banner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { showFormErrors } from "@/lib/show-form-errors";
import type { User } from "@/lib/types";
import { profileSchema, type ProfileInput, type ProfileValues } from "@/lib/validation";
import { updateProfile } from "./actions";

export function ProfileForm({ user }: { user: User }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user.fullName, phone: user.phone },
  });

  async function onSubmit(values: ProfileValues) {
    const result = await updateProfile(values);
    if (!result.ok) return showFormErrors(result, setError);
    toast.success(result.message);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4.5 rounded-3xl border border-line bg-white p-6"
    >
      <h2 className="font-display text-xl font-bold">My details</h2>
      {errors.root?.message && <FormBanner tone="error">{errors.root.message}</FormBanner>}
      <Field
        label="Full name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register("fullName")}
      />
      <Field
        label="Phone"
        type="tel"
        autoComplete="tel"
        hint="Shown to the other side only after a rent is confirmed"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <Button type="submit" className="self-start" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Save details"}
      </Button>
    </form>
  );
}
