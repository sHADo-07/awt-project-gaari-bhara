"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormBanner } from "@/components/form-banner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { showFormErrors } from "@/lib/show-form-errors";
import { registerSchema, type RegisterInput, type RegisterValues } from "@/lib/validation";
import { register as createAccount } from "../actions";

const ROLES = [
  { value: "RENTER", title: "Renter", text: "Find and book a vehicle" },
  { value: "OWNER", title: "Owner", text: "Post my vehicle for rent" },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput, unknown, RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      role: "RENTER",
      agree: false,
    },
  });

  async function onSubmit(values: RegisterValues) {
    const result = await createAccount(values);
    if (!result.ok) return showFormErrors(result, setError);
    toast.success(result.message);
    router.push(result.redirectTo ?? "/login");
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5 px-6 py-8 sm:px-10 lg:py-10"
    >
      {errors.root?.message && <FormBanner tone="error">{errors.root.message}</FormBanner>}

      <div className="grid gap-4.5 sm:grid-cols-2">
        <Field
          label="Full name"
          autoComplete="name"
          className="sm:col-span-2"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Field
          label="Phone"
          type="tel"
          autoComplete="tel"
          placeholder="01712345678"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="8–64 characters, one letter and one number"
          error={errors.password?.message}
          {...register("password")}
        />
        <Field
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </div>

      <fieldset>
        <legend className="mb-2.5 text-sm font-semibold">I want to</legend>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {ROLES.map((role) => (
            <label
              key={role.value}
              className="cursor-pointer rounded-2xl border-2 border-line bg-slate-50 px-4 py-3.5 has-checked:border-brand has-checked:bg-mist has-focus-visible:outline-3 has-focus-visible:outline-ocean"
            >
              <input type="radio" value={role.value} className="sr-only" {...register("role")} />
              <b className="block">{role.title}</b>
              <span className="text-[13px] text-muted">{role.text}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="flex items-center gap-2.5 text-sm text-muted">
          <input type="checkbox" className="size-4.5 accent-ocean" {...register("agree")} />I agree
          to settle prices and payments outside the app.
        </label>
        {errors.agree && <p className="mt-1.5 text-[13px] text-red-700">{errors.agree.message}</p>}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
