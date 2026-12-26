"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormBanner } from "@/components/form-banner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { showFormErrors } from "@/lib/show-form-errors";
import { loginSchema, type LoginValues } from "@/lib/validation";
import { login } from "../actions";

type Props = { next?: string; notice?: string };

export function LoginForm({ next, notice }: Props) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    const result = await login(values, next);
    if (!result.ok) return showFormErrors(result, setError);
    toast.success(result.message);
    router.push(result.redirectTo ?? "/");
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4.5 rounded-3xl bg-white p-6 shadow-[0_24px_48px_rgba(11,27,58,0.16)] sm:p-9"
    >
      <div>
        <h2 className="font-display text-3xl font-bold">Log in</h2>
        <p className="mt-1.5 text-[15px] text-muted">Use the email you registered with.</p>
      </div>

      {errors.root?.message ? (
        <FormBanner tone="error">{errors.root.message}</FormBanner>
      ) : (
        notice && <FormBanner tone="info">{notice}</FormBanner>
      )}

      <Field
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />
      <Field
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />

      <Button type="submit" variant="dark" disabled={isSubmitting}>
        {isSubmitting ? "Logging in…" : "Log in"}
      </Button>
      <p className="text-center text-sm text-muted">
        New to Gaari Bhara?{" "}
        <Link href="/register" className="font-semibold text-ocean underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
