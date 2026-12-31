import { createAuthClient } from "better-auth/react";
import { env } from "@/lib/env";

/**
 * Better Auth React client (FR-010, FR-015).
 *
 * Talks to this app's own `/api/auth/[...all]` handlers (same origin), so the
 * httpOnly session cookie is set and refreshed by the browser automatically —
 * sessions therefore survive reloads (FR-016) with no token handling in JS.
 * The Express API never sees this cookie: only the JWT from
 * `services/auth.service.ts#getJwt` travels there (CH-2).
 */
export const authClient = createAuthClient({
  baseURL: env.NEXT_PUBLIC_APP_URL,
  fetchOptions: {
    credentials: "include",
  },
});
