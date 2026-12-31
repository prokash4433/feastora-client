"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  Check,
  Image as ImageIcon,
  Loader2,
  Mail,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { AuthCard } from "@/components/auth/AuthCard";
import { authInputClass, FormField } from "@/components/auth/FormField";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AUTH_ROUTES } from "@/lib/constants";
import { PASSWORD_MIN_LENGTH, registerSchema } from "@/lib/validation";
import { PROFILE_IMAGE_MAX_BYTES, validateProfileImage } from "@/lib/image";
import { AuthError, signUp, signInWithGoogle } from "@/services/auth.service";
import { ImageUploadError, uploadProfileImage } from "@/services/upload.service";

/**
 * Registration form (FR-011–FR-013): name, email, password + confirmation,
 * optional profile picture, Terms checkbox, inline validation, success/error
 * feedback and Google sign-up. New accounts always become Customers — the
 * role is forced server-side and never accepted from this payload (FR-013,
 * FR-014). On success the user is signed in and routed to their dashboard.
 */

/** Live checklist under the password field (FR-011 — password validation). */
function PasswordRequirements({ value }: { value: string }) {
  const rules = [
    {
      label: `${PASSWORD_MIN_LENGTH}+ characters`,
      met: value.length >= PASSWORD_MIN_LENGTH,
    },
    { label: "one letter", met: /[A-Za-z]/.test(value) },
    { label: "one number", met: /\d/.test(value) },
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1">
      {rules.map((rule) => (
        <li
          key={rule.label}
          className={`flex items-center gap-1 ${rule.met ? "text-emerald-400" : "text-neutral-500"}`}
        >
          {rule.met ? (
            <Check className="h-3 w-3" aria-hidden="true" />
          ) : (
            <X className="h-3 w-3" aria-hidden="true" />
          )}
          {rule.label}
        </li>
      ))}
    </ul>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const redirectTo =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/dashboard";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  function handleImageChange(file: File | null) {
    setFormError(null);
    // Drop any previous picture error; a valid choice below re-adds its own.
    setFieldErrors((current) => {
      if (!("image" in current)) return current;
      const rest = { ...current };
      delete rest.image;
      return rest;
    });
    if (!file) {
      setImageFile(null);
      setImagePreview((previous) => {
        if (previous) URL.revokeObjectURL(previous);
        return null;
      });
      return;
    }
    const problem = validateProfileImage(file);
    if (problem) {
      setFieldErrors((current) => ({ ...current, image: problem }));
      setImageFile(null);
      setImagePreview((previous) => {
        if (previous) URL.revokeObjectURL(previous);
        return null;
      });
      return;
    }
    setImageFile(file);
    // Replace any previous preview and release its object URL immediately.
    setImagePreview((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return URL.createObjectURL(file);
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccess(null);

    const parsed = registerSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
      acceptTerms,
    });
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
      let image: string | undefined;
      if (imageFile) {
        // Host the picture on ImgBB first (FormData → /api/upload); the
        // public URL it returns is stored on the new user record as their
        // profile picture (FR-011, OPEN-07).
        try {
          image = await uploadProfileImage(imageFile);
        } catch (error) {
          setFormError(
            error instanceof ImageUploadError
              ? error.message
              : "That picture couldn’t be uploaded. Remove it or try another one.",
          );
          setPending(false);
          return;
        }
      }
      const user = await signUp(parsed.data, image);
      setSuccess(
        `Welcome to Feastora, ${user.name}! Your account has been created — redirecting…`,
      );
      await new Promise((resolve) => setTimeout(resolve, 700));
      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof AuthError
          ? error.message
          : "Registration failed. Please try again.",
      );
      setPending(false);
    }
  }

  async function handleGoogle() {
    setFormError(null);
    setGooglePending(true);
    try {
      await signInWithGoogle(redirectTo);
    } catch (error) {
      setFormError(
        error instanceof AuthError
          ? error.message
          : "Google sign-up failed. Please try again.",
      );
      setGooglePending(false);
    }
  }

  return (
    <AuthCard
      title="Create Your Account"
      subtitle="Join Feastora — it only takes a minute"
    >
      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
        {formError && <AuthAlert kind="error">{formError}</AuthAlert>}
        {success && <AuthAlert kind="success">{success}</AuthAlert>}

        <FormField id="name" label="Full Name" icon={User} error={fieldErrors.name}>
          <input
            id="name"
            name="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            placeholder="Jordan Rivera"
            required
            aria-invalid={fieldErrors.name ? true : undefined}
            className={authInputClass}
          />
        </FormField>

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
          autoComplete="new-password"
          error={fieldErrors.password}
          hint={<PasswordRequirements value={password} />}
        />

        <PasswordInput
          id="confirmPassword"
          label="Confirm Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
        />

        {/* Optional picture — validated in-browser, hosted on ImgBB on submit */}
        <div>
          <span className="block text-xs font-semibold tracking-wider text-neutral-400 uppercase">
            Profile Picture{" "}
            <span className="font-normal tracking-normal text-neutral-500 lowercase">
              (optional)
            </span>
          </span>
          <div className="mt-1.5 flex items-center gap-3 rounded-lg border border-white/10 bg-black/60 p-2.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-neutral-900">
              {imagePreview ? (
                // eslint-disable-next-line @next/next/no-img-element -- preview of a local File object
                <img
                  src={imagePreview}
                  alt="Profile preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageIcon className="h-5 w-5 text-neutral-600" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-neutral-400">
                {imageFile
                  ? imageFile.name
                  : `JPEG, PNG or WebP · max ${Math.round(PROFILE_IMAGE_MAX_BYTES / (1024 * 1024))} MB`}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => handleImageChange(event.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1.5 rounded-md border border-white/15 px-3 py-1 text-xs font-semibold text-white transition-colors hover:border-red-500 hover:text-red-500 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
              >
                Choose File
              </button>
            </div>
            {imageFile && (
              <button
                type="button"
                onClick={() => handleImageChange(null)}
                aria-label="Remove selected picture"
                className="rounded-md p-1.5 text-neutral-500 transition-colors hover:text-red-500 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          {fieldErrors.image && (
            <p className="mt-1.5 text-xs text-red-400">{fieldErrors.image}</p>
          )}
        </div>

        {/* Terms — required (reference design) */}
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-neutral-400">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(event) => setAcceptTerms(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 accent-red-600"
            />
            <span>
              I agree to the{" "}
              <span className="font-medium text-red-500">Terms of Service</span> and{" "}
              <span className="font-medium text-red-500">Privacy Policy</span>.
            </span>
          </label>
          {fieldErrors.acceptTerms && (
            <p className="mt-1.5 text-xs text-red-400">{fieldErrors.acceptTerms}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending || googlePending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <UserPlus className="h-4 w-4" aria-hidden="true" />
          )}
          {pending ? "Creating account…" : "Register"}
        </button>

        <div className="flex items-center gap-3 text-xs font-medium tracking-widest text-neutral-500 uppercase">
          <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
          or
          <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
        </div>

        <GoogleButton
          onClick={handleGoogle}
          pending={googlePending}
          label="Sign up with Google"
        />
      </form>

      <p className="mt-6 text-center text-sm text-neutral-400">
        Already have an account?{" "}
        <Link
          href={
            redirectTo !== "/dashboard"
              ? `${AUTH_ROUTES.login}?redirect=${encodeURIComponent(redirectTo)}`
              : AUTH_ROUTES.login
          }
          className="font-semibold text-red-500 transition-colors hover:text-red-400"
        >
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
