"use client";

import { createContext, useMemo, type ReactNode } from "react";
import { authClient } from "@/lib/auth-client";
import type { Role, SessionUser } from "@/types/auth";

/** Session lifecycle mirrored from the auth flow (FR-015, FR-100). */
export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  status: AuthStatus;
  /** `null` while logged out or while the session is still resolving. */
  user: SessionUser | null;
}

/**
 * Holds the authenticated user for the whole client app (FR-015).
 *
 * Backed by Better Auth's `useSession()`: the httpOnly session cookie is read
 * on the server, so the state survives reloads (FR-016) and every consumer —
 * Navbar, guards, dashboards — sees one consistent source of truth. The role
 * travels with the session (set server-side only, FR-013/FR-014); anything
 * unexpected degrades to `customer` (fail closed).
 */
export const AuthContext = createContext<AuthContextValue | null>(null);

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
      : "customer";
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending } = authClient.useSession();

  const value = useMemo<AuthContextValue>(() => {
    if (isPending) return { status: "loading", user: null };
    if (!data?.user) return { status: "unauthenticated", user: null };
    return { status: "authenticated", user: toSessionUser(data.user) };
  }, [data, isPending]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
