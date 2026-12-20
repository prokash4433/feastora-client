import { serverEnv } from "@/lib/env.server";

/**
 * Public auth capability flags (OPEN-15).
 *
 * The register/login screens need to know whether Google sign-in is usable
 * *before* rendering the button, and the answer must come from the same
 * server-side credentials that configure Better Auth — a `NEXT_PUBLIC_*`
 * mirror could drift. This response intentionally carries no secrets.
 */
export function GET(): Response {
  return Response.json(
    { google: serverEnv.google.enabled },
    { headers: { "Cache-Control": "no-store" } },
  );
}
