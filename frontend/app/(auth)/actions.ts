"use server";

import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { toFormError, type FormResult } from "@/lib/form-result";
import { deleteToken, saveToken } from "@/lib/session";
import { homeFor } from "@/lib/token";
import type { LoginResponse, User } from "@/lib/types";
import type { LoginValues, RegisterValues } from "@/lib/validation";

export async function login(values: LoginValues, next?: string): Promise<FormResult> {
  try {
    const { accessToken, expiresIn, user } = await api<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email: values.email, password: values.password },
    });
    await saveToken(accessToken, expiresIn);

    const isOwnPath = next?.startsWith("/") && !/^\/[/\\]/.test(next);
    return {
      ok: true,
      message: `Welcome back, ${user.fullName}`,
      redirectTo: isOwnPath ? next : homeFor(user.role),
    };
  } catch (error) {
    return toFormError(error, ["email", "password"]);
  }
}

export async function register(values: RegisterValues): Promise<FormResult> {
  try {
    await api<User>("/auth/register", {
      method: "POST",
      body: {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        password: values.password,
        role: values.role,
      },
    });
    return {
      ok: true,
      message: "Account created. Log in to start.",
      redirectTo: "/login",
    };
  } catch (error) {
    return toFormError(error, ["fullName", "email", "phone", "password", "role"]);
  }
}

export async function logout() {
  await api("/auth/logout", { method: "POST" }).catch(() => null);
  await deleteToken();
  redirect("/login");
}
