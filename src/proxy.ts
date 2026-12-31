import { NextResponse, type NextRequest } from "next/server";
import { getAuth } from "@/lib/auth-server";
import { AUTH_ROUTES, DASHBOARD_ROUTES } from "@/lib/constants";
import type { Role } from "@/types/auth";

/**
 * Request proxy — Next 16 renamed the `middleware.ts` convention to
 * `proxy.ts`; it runs before every matched request is rendered.
 *
 * Guards (FR-015, FR-016, FR-017, DEP-4 — feastora-docs/security-plan.md §3):
 *  - no session on `/dashboard/**`      → redirect to `/login`
 *  - session on `/login` or `/register` → redirect to the role's dashboard
 *  - session on the *wrong* dashboard   → redirect to the right one
 *
 * The session is read server-side from the Better Auth cookie via
 * `auth.api.getSession`, so the rules hold across reloads and cannot be
 * bypassed by editing frontend routes (the API enforces the same rules again
 * in Express — CH-2). When MongoDB is unreachable the guard fails closed for
 * dashboards and lets the auth pages render so the login form stays usable.
 */
async function getSessionUser(request: NextRequest) {
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({ headers: request.headers });
    return session?.user ?? null;
  } catch {
    return null;
  }
}

/** Only the three known roles route; anything else behaves as a customer. */
function resolveRole(user: object): Role {
  const role = (user as { role?: unknown }).role;
  return role === "manager" || role === "admin" ? role : "customer";
}

function getSafeRedirect(redirectParam: string | null): string | null {
  if (!redirectParam) return null;
  if (!redirectParam.startsWith("/") || redirectParam.startsWith("//")) return null;
  return redirectParam;
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const isAuthPage = pathname === AUTH_ROUTES.login || pathname === AUTH_ROUTES.register;
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isPackageDetails = pathname.startsWith("/packages/") && pathname !== "/packages/";

  if (!isAuthPage && !isDashboard && !isPackageDetails) return NextResponse.next();

  const user = await getSessionUser(request);

  if (isAuthPage) {
    if (user) {
      const redirectTo =
        getSafeRedirect(request.nextUrl.searchParams.get("redirect")) ??
        DASHBOARD_ROUTES[resolveRole(user)];
      return NextResponse.redirect(new URL(redirectTo, request.url));
    }
    return NextResponse.next();
  }

  if (isPackageDetails) {
    if (!user) {
      const registerUrl = new URL(AUTH_ROUTES.register, request.url);
      registerUrl.searchParams.set("redirect", `${pathname}${search}`);
      return NextResponse.redirect(registerUrl);
    }
    return NextResponse.next();
  }

  // Protected dashboard surface.
  if (!user) {
    return NextResponse.redirect(new URL(AUTH_ROUTES.login, request.url));
  }
  const home = DASHBOARD_ROUTES[resolveRole(user)];
  if (pathname !== home && !pathname.startsWith(`${home}/`)) {
    return NextResponse.redirect(new URL(home, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Auth surfaces only: static assets and public pages never run this code.
  matcher: ["/dashboard/:path*", "/packages/:id", "/login", "/register"],
};
