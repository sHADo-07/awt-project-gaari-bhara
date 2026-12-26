import { z } from "zod";

const fullName = z
  .string()
  .trim()
  .min(2, "Enter your full name")
  .max(80, "Name can be 80 characters at most")
  .regex(/^[\p{L}][\p{L} .'-]*$/u, "Use letters, spaces, dots, apostrophes and hyphens only");

const phone = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^(\+?880|0)1[3-9]\d{8}$/, "Use a Bangladesh number like 01712345678"));

const newPassword = z
  .string()
  .regex(/^(?=.*[A-Za-z])(?=.*\d).{8,64}$/, "Use 8–64 characters with a letter and a number");

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email").pipe(z.email("Enter a valid email address")),
  password: z.string().min(1, "Enter your password").max(64, "Password is too long"),
});

export const registerSchema = z
  .object({
    fullName,
    email: z
      .string()
      .trim()
      .min(1, "Enter your email")
      .pipe(z.email("Enter a valid email address")),
    phone,
    password: newPassword,
    confirmPassword: z.string().min(1, "Type the password again"),
    role: z.enum(["RENTER", "OWNER"]),
    agree: z.boolean().refine((value) => value, "Please tick this box to continue"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const profileSchema = z.object({ fullName, phone });

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(64),
    newPassword,
    confirmPassword: z.string().min(1, "Type the new password again"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterInput = z.input<typeof registerSchema>;
export type RegisterValues = z.output<typeof registerSchema>;
export type ProfileInput = z.input<typeof profileSchema>;
export type ProfileValues = z.output<typeof profileSchema>;
export type PasswordValues = z.infer<typeof passwordSchema>;
