import * as dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const EXAMPLE_SECRET = "change-this-to-a-long-random-text";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(5000),
  CORS_ORIGINS: z.string().default("http://localhost:3000"),

  JWT_BEARER_SECRET: z
    .string()
    .min(16, "Use at least 16 characters")
    .refine((value) => value !== EXAMPLE_SECRET, "Write your own long random text here"),
  JWT_TTL: z.coerce.number().positive().default(3600),

  DB_HOST: z.string().default("localhost"),
  DB_PORT: z.coerce.number().default(5432),
  DB_DATABASE: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),

  MAILER_HOST: z.string().default(""),
  MAILER_PORT: z.coerce.number().default(2525),
  MAILER_SECURE: z.stringbool().default(false),
  MAILER_USER: z.string().default(""),
  MAILER_PASSWORD: z.string().default(""),
  MAILER_FROM: z.string().default("Gaari Bhara <no-reply@gaaribhara.test>"),
});

const result = envSchema.safeParse(process.env);

// Stop at the start with a clear message, not later in the middle of a request.
if (!result.success) {
  throw new Error(`Please fix your .env file:\n${z.prettifyError(result.error)}`);
}

export const env = result.data;
