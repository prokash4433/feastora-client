import { NextResponse } from "next/server";

/**
 * Request proxy — Next 16 renamed the `middleware.ts` file/export convention
 * to `proxy.ts`; behaviour is identical (runs before the request is resolved).
 *
 * Stage 1: pass-through. Stage 2 adds session handling here:
 *  - no session cookie on protected prefixes → redirect to `/login`
 *  - wrong role on a dashboard prefix → redirect to the role's dashboard
 *  - authenticated user on `/login` or `/register` → redirect to their dashboard
 *
 * Requirements: FR-015, FR-016, CH-2 (see feastora-docs/security-plan.md §3
 * and development-roadmap.md Stage 2). Session data comes from the Better Auth
 * cookie set by the Next.js auth handlers — this proxy never talks to the
 * Express API.
 */
export function proxy(): NextResponse {
  // Intentionally empty until Stage 2 — keep the matcher so the hook point is
  // already wired for the protected prefixes. Stage 2 adds a `request:
  // NextRequest` parameter and reads the Better Auth session cookie here.
  return NextResponse.next();
}

export const config = {
  // Auth surfaces only: static assets and public pages never run this code.
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
