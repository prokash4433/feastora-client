"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Loader2, LogIn, Mail } from "lucide-react";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { AuthCard } from "@/components/auth/AuthCard";
import { authInputClass, FormField } from "@/components/auth/FormField";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AUTH_ROUTES } from "@/lib/constants";
import { loginSchema } from "@/lib/validation";
import { authClient } from "@/lib/auth-client";
import { AuthError, signIn, signInWithGoogle } from "@/services/auth.service";

/**
 * Login form (FR-015, FR-100): email + password with validation, meaningful
 * invalid-credential errors, Remember Me, the password-reset note (OPEN-08)
 * and Google sign-in. On success the user lands on their role dashboard —
 * `src/proxy.ts` resolves the final route from the session.
 */
export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const redirectTo =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setInfo(null);
    setSuccess(null);

    const parsed = loginSchema.safeParse({ email, password, rememberMe });
    if (!parsed.success) {
      setFieldErrors(
        Object.fromEntries(
          parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
        ),
      );
      return;
    }

    setFieldErrors({});
    setPending(true);
    try {
      const user = await signIn(parsed.data);
      const sessionRes = await authClient.getSession({
        fetchOptions: { cache: "no-store" },
      });
      if (!sessionRes.data?.user) {
        setFormError("Session could not be verified. Please try signing in again.");
        setPending(false);
        return;
      }
      setSuccess(`Welcome back, ${user.name}! Redirecting…`);
      await new Promise((resolve) => setTimeout(resolve, 600));
      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof AuthError ? error.message : "Login failed. Please try again.",
      );
      setPending(false);
    }
  }

  async function handleGoogle() {
    setFormError(null);
    setInfo(null);
    setGooglePending(true);
    try {
      await signInWithGoogle(redirectTo);
      // The browser navigates to Google (or the callback) on success.
    } catch (error) {
      setFormError(
        error instanceof AuthError
          ? error.message
          : "Google sign-in failed. Please try again.",
      );
      setGooglePending(false);
    }
  }

  return (
    <AuthCard title="Welcome Back" subtitle="Log in to continue to Feastora">
      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
        {formError && <AuthAlert kind="error">{formError}</AuthAlert>}
        {success && <AuthAlert kind="success">{success}</AuthAlert>}
        {info && <AuthAlert kind="info">{info}</AuthAlert>}

        <FormField id="email" label="Email" icon={Mail} error={fieldErrors.email}>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            required
            aria-invalid={fieldErrors.email ? true : undefined}
            className={authInputClass}
          />
        </FormField>

        <PasswordInput
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          error={fieldErrors.password}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-neutral-400">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-4 w-4 rounded border-white/20 accent-red-600"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() =>
              setInfo(
                "Password reset by email isn’t enabled in this build — contact support to recover your account.",
              )
            }
            className="font-medium text-red-500 transition-colors hover:text-red-400 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={pending || googlePending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogIn className="h-4 w-4" aria-hidden="true" />
          )}
          {pending ? "Logging in…" : "Login"}
        </button>

        <div className="flex items-center gap-3 text-xs font-medium tracking-widest text-neutral-500 uppercase">
          <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
          or
          <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
        </div>

        <GoogleButton onClick={handleGoogle} pending={googlePending} />
      </form>

      <p className="mt-6 text-center text-sm text-neutral-400">
        Don’t have an account?{" "}
        <Link
          href={
            redirectTo !== "/dashboard"
              ? `${AUTH_ROUTES.register}?redirect=${encodeURIComponent(redirectTo)}`
              : AUTH_ROUTES.register
          }
          className="font-semibold text-red-500 transition-colors hover:text-red-400"
        >
          Register
        </Link>
      </p>
    </AuthCard>
  );
}
