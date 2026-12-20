/**
 * In-memory cache for the Better Auth JWT sent to the Express API (CH-2).
 *
 * The JWT is fetched from `GET /api/auth/token` (the session cookie authorises
 * the call) and kept only in memory — never in localStorage — so an XSS can
 * not read it at rest. After a reload the next protected API call simply
 * fetches a fresh token; expiry is read from the token itself so a stale one
 * is never attached.
 */
import { env } from "@/lib/env";

interface CachedJwt {
  token: string;
  /** Unix ms at which the token's own `exp` claim expires. */
  expiresAt: number;
}

let cached: CachedJwt | null = null;

/** Read the `exp` claim without verifying — cache bookkeeping only. */
function readExp(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const parsed = JSON.parse(atob(normalized)) as { exp?: number };
    return typeof parsed.exp === "number" ? parsed.exp * 1000 : null;
  } catch {
    return null;
  }
}

/** Synchronous peek — attaches a token when one is already warm. */
export function peekJwt(): string | null {
  if (cached && cached.expiresAt > Date.now() + 15_000) return cached.token;
  cached = null;
  return null;
}

export function storeJwt(token: string): void {
  cached = { token, expiresAt: readExp(token) ?? Date.now() + 60_000 };
}

export function clearJwt(): void {
  cached = null;
}

/**
 * Return a valid JWT, fetching a fresh one from Better Auth when the cache is
 * cold or the cached token is about to expire. `null` means "no session".
 */
export async function getJwt(): Promise<string | null> {
  const warm = peekJwt();
  if (warm) return warm;
  try {
    const response = await fetch(`${env.NEXT_PUBLIC_APP_URL}/api/auth/token`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return null;
    const body = (await response.json().catch(() => null)) as { token?: unknown } | null;
    if (typeof body?.token !== "string" || body.token.length === 0) return null;
    storeJwt(body.token);
    return body.token;
  } catch {
    return null;
  }
}
