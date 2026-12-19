import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage Catering Packages",
};

/**
 * Manage Catering Packages — placeholder page (skeleton only).
 *
 * List of the manager own packages with availability status, complete menu inspection and update or delete actions.
 *
 * Requirements: FR-063
 * Planned in: Stage 3 (see feastora-docs/development-roadmap.md).
 */
export default function ManagerPackagesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 3 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">
        Manage Catering Packages
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        List of the manager own packages with availability status, complete menu
        inspection and update or delete actions. This placeholder is replaced by the real
        implementation in Stage 3.
      </p>
    </main>
  );
}
