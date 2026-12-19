import { useContext } from "react";
import { AuthContext, type AuthContextValue } from "@/providers/AuthProvider";

/**
 * Read the current session (FR-015): `status` drives loading/redirect UX and
 * `user` carries the role used for dashboard guards (FR-017).
 *
 * Stage 1 always reports `unauthenticated`; Stage 2 backs it with Better Auth.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }
  return context;
}
