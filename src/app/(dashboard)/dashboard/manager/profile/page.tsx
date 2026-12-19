import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Business and Profile",
};

/**
 * Business and Profile — placeholder page (skeleton only).
 *
 * Business name, description, contact number, address and business image plus personal profile information.
 *
 * Requirements: FR-069
 * Planned in: Stage 2 (see feastora-docs/development-roadmap.md).
 */
export default function ManagerProfilePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 2 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Business and Profile</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Business name, description, contact number, address and business image plus
        personal profile information. This placeholder is replaced by the real
        implementation in Stage 2.
      </p>
    </main>
  );
}
