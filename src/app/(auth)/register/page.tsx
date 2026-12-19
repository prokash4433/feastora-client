import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register",
};

/**
 * Register — placeholder page (skeleton only).
 *
 * Registration with name, email, password and profile information, unique email enforcement and Google sign up. New accounts receive the Customer role.
 *
 * Requirements: FR-011, FR-012, FR-013, FR-102
 * Planned in: Stage 2 (see feastora-docs/development-roadmap.md).
 */
export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 2 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Register</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Registration with name, email, password and profile information, unique email
        enforcement and Google sign up. New accounts receive the Customer role. This
        placeholder is replaced by the real implementation in Stage 2.
      </p>
    </main>
  );
}
