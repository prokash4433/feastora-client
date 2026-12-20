import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth-server";
import { passwordSchema } from "@/lib/validation/auth.schema";

/**
 * Better Auth endpoint mount (FR-010) — every auth route lives under
 * `/api/auth/*` on this origin: sign-up, sign-in, Google OAuth callbacks,
 * session, sign-out, JWKS … (used by Express in CH-2).
 *
 * Server-side validation runs before delegating (FR-102): the sign-up password
 * is re-checked against the exact same policy the register form uses, so a
 * tampered client cannot skip it. A database that is not yet reachable answers
 * `503 AUTH_UNAVAILABLE` with an actionable message instead of a stack trace.
 */
type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

async function guardSignUpPassword(request: Request): Promise<Response | null> {
  const body = (await request
    .clone()
    .json()
    .catch(() => null)) as { password?: unknown } | null;
  const result = passwordSchema.safeParse(body?.password);
  if (result.success) return null;
  const message =
    typeof body?.password === "string"
      ? (result.error.issues[0]?.message ?? "Password does not meet the requirements.")
      : "Password is required.";
  return Response.json({ code: "WEAK_PASSWORD", message }, { status: 400 });
}

async function dispatch(request: Request, method: Method): Promise<Response> {
  try {
    if (method === "POST" && new URL(request.url).pathname.endsWith("/sign-up/email")) {
      const rejected = await guardSignUpPassword(request);
      if (rejected) return rejected;
    }
    const auth = await getAuth();
    const handlers = toNextJsHandler(auth.handler);
    return await handlers[method](request);
  } catch (error) {
    console.error("[auth] request failed:", error);
    return Response.json(
      {
        code: "AUTH_UNAVAILABLE",
        message:
          "Authentication service is unavailable. Make sure MongoDB is running and MONGODB_URI is set in .env.local.",
      },
      { status: 503 },
    );
  }
}

export const GET = (request: Request) => dispatch(request, "GET");
export const POST = (request: Request) => dispatch(request, "POST");
export const PATCH = (request: Request) => dispatch(request, "PATCH");
export const PUT = (request: Request) => dispatch(request, "PUT");
export const DELETE = (request: Request) => dispatch(request, "DELETE");
