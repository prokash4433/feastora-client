/**
 * Authentication service — the client-side auth surface (api-documentation §4).
 *
 * Auth does NOT hit the Express API: register, login, Google OAuth, session
 * and logout run through Better Auth route handlers on the Next.js origin
 * (`/api/auth/[...all]`), and only the resulting JWT travels to Express (CH-2).
 *
 * Planned exports (Stage 2, FR-010–FR-017, FR-100, FR-102):
 *   signUp() / signIn() / signInWithGoogle() / signOut() / useSession()
 *
 * The Better Auth client instance lives in `@/lib/auth-client`; this module
 * will wrap it with typed payloads and error mapping.
 * Skeleton only — nothing is wired yet.
 */
export {};
