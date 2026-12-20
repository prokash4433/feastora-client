import { authClient } from "@/lib/auth-client";
import { clearJwt, getJwt } from "@/lib/jwt-cache";
import type { LoginInput, RegisterInput } from "@/lib/validation/auth.schema";
import type { Role, SessionUser } from "@/types/auth";

/**
 * Authentication service — the client-side auth surface (api-documentation §4).
 *
 * Auth does NOT hit the Express API: register, login, Google OAuth, session
 * and logout run through Better Auth route handlers on the Next.js origin
 * (`/api/auth/[...all]`), and only the resulting JWT travels to Express (CH-2,
 * see `getJwt` in `@/lib/jwt-cache`). Every failure surfaces as a typed
 * `AuthError` with a message that is safe and meaningful to show to the user
 * (FR-011, FR-015, FR-100).
 */

/** Expected shape of a Better Auth / better-fetch error (best-effort read). */
interface AuthErrorLike {
  code?: string;
  message?: string;
  status?: number;
  body?: { code?: string; message?: string } | null;
}

export class AuthError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "AuthError";
    this.code = code;
  }
}

/** User-facing copy for known failure codes (FR-015 — meaningful errors). */
const ERROR_MESSAGES: Record<string, string> = {
  EMAIL_ALREADY_EXISTS:
    "An account with this email already exists. Try logging in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Try logging in instead.",
  INVALID_EMAIL_OR_PASSWORD:
    "Incorrect email or password. Please check your credentials and try again.",
  INVALID_PASSWORD: "That password is not valid. Please try again.",
  WEAK_PASSWORD:
    "Password must be at least 8 characters and include a letter and a number.",
  TOO_MANY_REQUESTS: "Too many attempts. Please wait a moment and try again.",
  PROVIDER_NOT_FOUND:
    "Google sign-in isn't configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local to enable it.",
  OAUTH_CALLBACK_ERROR: "Google sign-in was cancelled or failed. Please try again.",
  SIGN_UP_DISABLED: "Registration is currently disabled.",
  UNAUTHORIZED: "Please sign in to continue.",
  SESSION_EXPIRED: "Your session expired. Please sign in again.",
  AUTH_UNAVAILABLE:
    "Authentication service is unavailable. Make sure MongoDB is running and MONGODB_URI is set in .env.local.",
};

const NETWORK_MESSAGE =
  "Couldn't reach the authentication service. Please check your connection and try again.";

function readError(error: unknown): { code?: string; message?: string; status?: number } {
  if (typeof error !== "object" || error === null) return {};
  const flat = error as AuthErrorLike;
  const body = flat.body && typeof flat.body === "object" ? flat.body : flat;
  return {
    code: typeof body.code === "string" ? body.code : undefined,
    message: typeof body.message === "string" ? body.message : undefined,
    status: typeof flat.status === "number" ? flat.status : undefined,
  };
}

function toAuthError(error: unknown, fallback: string): AuthError {
  const { code, message, status } = readError(error);
  if (status === 0 || status === undefined) {
    // better-fetch reports unreachable backends without an HTTP status.
    if (!code) return new AuthError(NETWORK_MESSAGE, "NETWORK_ERROR");
  }
  const known = code ? ERROR_MESSAGES[code] : undefined;
  return new AuthError(known ?? message ?? fallback, code);
}

/** Normalise any user payload into the app's `SessionUser` (FR-017 roles). */
function toSessionUser(user: {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: unknown;
}): SessionUser {
  const role: Role =
    user.role === "manager" || user.role === "admin" || user.role === "customer"
      ? user.role
      : "customer"; // FR-013: anything unknown is a customer (fail closed)
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role,
  };
}

/** Public auth capability flags served by `/api/auth/config` (OPEN-15). */
export interface AuthConfig {
  google: boolean;
}

let configPromise: Promise<AuthConfig> | null = null;

/** Cached fetch of which social providers are configured (never throws). */
export function getAuthConfig(): Promise<AuthConfig> {
  if (!configPromise) {
    configPromise = fetch("/api/auth/config", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { google: false }))
      .then((payload: { google?: unknown }) => ({ google: Boolean(payload.google) }))
      .catch(() => {
        configPromise = null;
        return { google: false };
      });
  }
  return configPromise;
}

/**
 * Register with name, email and password (FR-011). Better Auth enforces the
 * unique email and the shared password policy; the caller's zod parse has
 * already validated every field. On success the session cookie is set
 * automatically (autoSignIn) and the new account is a Customer (FR-013).
 */
export async function signUp(input: RegisterInput, image?: string): Promise<SessionUser> {
  const { data, error } = await authClient.signUp.email({
    name: input.name,
    email: input.email,
    password: input.password,
    ...(image ? { image } : {}),
  });
  if (error) throw toAuthError(error, "Registration failed. Please try again.");
  if (!data?.user) throw new AuthError("Registration failed. Please try again.");
  return toSessionUser(data.user);
}

/**
 * Login with email + password (FR-015). The JWT is warmed up right away so
 * the first Express API call can attach it without an extra round-trip (CH-2).
 */
export async function signIn(input: LoginInput): Promise<SessionUser> {
  const { data, error } = await authClient.signIn.email({
    email: input.email,
    password: input.password,
    rememberMe: input.rememberMe,
  });
  if (error) throw toAuthError(error, "Login failed. Please try again.");
  if (!data?.user) throw new AuthError("Login failed. Please try again.");
  void getJwt(); // warm the JWT cache; failures just lazy-load later
  return toSessionUser(data.user);
}

/** Google social sign-up / sign-in (FR-012, FR-015). Redirects the browser. */
export async function signInWithGoogle(callbackURL = "/dashboard"): Promise<void> {
  const config = await getAuthConfig();
  if (!config.google) {
    throw new AuthError(
      ERROR_MESSAGES.PROVIDER_NOT_FOUND ??
        "Google sign-in isn't configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local to enable it.",
      "GOOGLE_NOT_CONFIGURED",
    );
  }
  const { error } = await authClient.signIn.social({ provider: "google", callbackURL });
  if (error) throw toAuthError(error, "Google sign-in failed. Please try again.");
}

/**
 * Secure logout (FR-016): revokes the session server-side, clears the cookie
 * and drops the cached JWT. Callers navigate away regardless of the outcome —
 * a failed sign-out never leaves a half-dead local token behind.
 */
export async function signOut(): Promise<void> {
  clearJwt();
  const { error } = await authClient.signOut();
  if (error) throw toAuthError(error, "Sign out failed. Please try again.");
}
