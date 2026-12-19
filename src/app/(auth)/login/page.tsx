import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login",
};

/**
 * Login — placeholder page (skeleton only).
 *
 * Email and password login plus Google social login, with validation, loading and error states.
 *
 * Requirements: FR-015, FR-016, FR-100, FR-102
 * Planned in: Stage 2 (see feastora-docs/development-roadmap.md).
 */
export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 2 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Login</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Email and password login plus Google social login, with validation, loading and
        error states. This placeholder is replaced by the real implementation in Stage 2.
      </p>
    </main>
  );
}
