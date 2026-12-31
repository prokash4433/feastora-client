import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import type { Db } from "mongodb";
import { env } from "@/lib/env";
import { serverEnv } from "@/lib/env.server";
import { getDb } from "@/lib/mongo";

/**
 * Better Auth server instance (FR-010–FR-016, CH-2, AD-007).
 *
 * Runs inside this Next.js app and serves `/api/auth/[...all]` with the
 * MongoDB adapter. Design decisions:
 *
 * - **Roles are never client-writable.** `role`/`status` are declared with
 *   `input: false` (stripped from sign-up/sign-in/update payloads) *and*
 *   forced by database hooks, so no request can self-assign Manager/Admin
 *   (FR-013, FR-014). Role changes happen only through the Express admin API.
 * - **Google is env-gated** — the provider is registered only when
 *   `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` exist (OPEN-15).
 * - **JWT plugin** signs 15-minute tokens (issuer/audience = app origin) that
 *   Express verifies against `/api/auth/jwks` (CH-2). The payload carries the
 *   identity + role so `verifyToken` needs no database round-trip.
 * - Email verification and password reset are disabled by decision OPEN-08
 *   (no mail service in scope); the login UI links explain that.
 *
 * The instance is created lazily on first use so importing this module never
 * opens a network connection (build, proxy and route handlers all import it).
 */
function createAuth(db: Db) {
  return betterAuth({
    /** Auth endpoints resolve to `${baseURL}/api/auth/*` (Next.js origin). */
    baseURL: env.NEXT_PUBLIC_APP_URL,
    trustedOrigins: [env.NEXT_PUBLIC_APP_URL],
    secret: serverEnv.betterAuthSecret,
    database: mongodbAdapter(db),
    advanced: {
      useSecureCookies: process.env.NODE_ENV === "production",
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false, // OPEN-08
      minPasswordLength: 8,
      maxPasswordLength: 128,
      autoSignIn: true,
    },
    ...(serverEnv.google.enabled
      ? {
          socialProviders: {
            google: {
              clientId: serverEnv.google.clientId as string,
              clientSecret: serverEnv.google.clientSecret as string,
              scope: ["openid", "email", "profile"],
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        // FR-013: every account starts as a Customer; input:false keeps the
        // field out of every client payload (sign-up, sign-in, update).
        role: { type: "string", defaultValue: "customer", input: false },
        status: { type: "string", defaultValue: "active", input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          // Defence in depth (FR-013/FR-014): whatever a payload claims, a new
          // account is always an active customer — Google sign-ups included.
          before: async (user) => ({
            data: { ...user, role: "customer", status: "active" },
          }),
        },
        update: {
          // FR-014: role/status are never writable through Better Auth — the
          // only sanctioned path is the admin-only Express role endpoint.
          before: async (data) => {
            if (!("role" in data) && !("status" in data)) return;
            const safe = { ...data } as Record<string, unknown>;
            delete safe.role;
            delete safe.status;
            return { data: safe };
          },
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // session cookie lives 7 days (FR-016)
      updateAge: 60 * 60 * 24, // refresh once a day
      cookieCache: { enabled: true, maxAge: 60 * 5 }, // 5-minute cookie cache
    },
    plugins: [
      jwt({
        jwt: {
          issuer: env.NEXT_PUBLIC_APP_URL,
          audience: env.NEXT_PUBLIC_APP_URL,
          expirationTime: "15m",
          // Minimal claims: identity travels as `sub`, everything else the
          // Express verifyToken middleware needs (CH-2).
          definePayload: (session) => ({
            role: (session.user.role as string | undefined) ?? "customer",
            email: session.user.email,
            name: session.user.name,
            image: session.user.image ?? null,
          }),
        },
      }),
      nextCookies(), // must stay last — sets cookies from Next.js route handlers
    ] satisfies BetterAuthPlugin[],
  });
}

type AuthInstance = ReturnType<typeof createAuth>;

let instance: AuthInstance | null = null;

/**
 * Memoized Better Auth instance. Connects to MongoDB on first use; a failed
 * connection is not cached, so the next request retries (auth routes answer
 * 503 until the database is reachable).
 */
export async function getAuth(): Promise<AuthInstance> {
  if (!instance) {
    instance = createAuth(await getDb());
  }
  return instance;
}
