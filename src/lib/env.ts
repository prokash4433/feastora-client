import { z } from "zod";

/**
 * Client-safe environment validation.
 *
 * Only `NEXT_PUBLIC_*` variables are read here: Next.js inlines them into the
 * bundle at build time. Server-only secrets (Stripe, Gemini, MongoDB, ...) live
 * exclusively on the Express backend and must never be added to this file.
 *
 * NOTE: access `process.env.NEXT_PUBLIC_*` with literal keys so the values can
 * be statically inlined by the compiler.
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z
    .string()
    .min(1)
    .refine((value) => /^https?:\/\//.test(value), {
      message: "NEXT_PUBLIC_API_BASE_URL must be an http(s) URL",
    }),
  NEXT_PUBLIC_APP_URL: z
    .string()
    .min(1)
    .refine((value) => /^https?:\/\//.test(value), {
      message: "NEXT_PUBLIC_APP_URL must be an http(s) URL",
    }),
});

const parsed = clientEnvSchema.safeParse({
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid client environment variables:\n${issues}`);
}

export const env = parsed.data;
