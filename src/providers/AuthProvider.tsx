"use client";

import { createContext, useMemo, type ReactNode } from "react";
import type { SessionUser } from "@/types/auth";

/** Session lifecycle mirrored from the auth flow (FR-015, FR-100). */
export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  status: AuthStatus;
  /** `null` while logged out or while the session is still resolving. */
  user: SessionUser | null;
}

/**
 * Holds the authenticated user for the whole client app.
 *
 * Stage 1 ships a constant logged-out state so navigation, guards and the
 * `useAuth()` hook have a stable contract. Stage 2 replaces the constant with
 * Better Auth's `useSession()` (FR-010, FR-015) — the shape of this context
 * does not change.
 */
export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const value = useMemo<AuthContextValue>(
    () => ({ status: "unauthenticated", user: null }),
    [],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
