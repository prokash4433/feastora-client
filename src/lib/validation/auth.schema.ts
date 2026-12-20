import { z } from "zod";

/**
 * Auth form schemas (FR-011, FR-015, FR-102).
 *
 * One policy, two enforcements: the register/login forms parse with these
 * schemas before any network call, and the Better Auth sign-up route handler
 * re-checks the password with the very same `passwordSchema`, so a tampered
 * client cannot skip validation (coding-conventions.md §5 — client and server
 * validate identically).
 */

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

/** Password policy, shared verbatim with the server-side sign-up guard. */
export const passwordSchema = z
  .string()
  .min(1, "Password is required.")
  .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`)
  .min(
    PASSWORD_MIN_LENGTH,
    `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
  )
  .regex(/[A-Za-z]/, "Password must contain at least one letter.")
  .regex(/\d/, "Password must contain at least one number.");

/** Trimmed, format-checked email used by both auth forms. */
const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .pipe(z.email("Please enter a valid email address."));

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(80, "Name must be at most 80 characters."),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
    acceptTerms: z.boolean().refine((accepted) => accepted, {
      message: "You must accept the Terms of Service to register.",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Please enter your password."),
  rememberMe: z.boolean().optional().default(false),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
