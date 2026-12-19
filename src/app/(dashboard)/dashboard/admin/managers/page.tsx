import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage Catering Managers",
};

/**
 * Manage Catering Managers — placeholder page (skeleton only).
 *
 * View, authorize, activate or deactivate catering managers and inspect the packages and bookings associated with each manager.
 *
 * Requirements: FR-071
 * Planned in: Stage 2 (see feastora-docs/development-roadmap.md).
 */
export default function AdminManagersPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 2 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">
        Manage Catering Managers
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        View, authorize, activate or deactivate catering managers and inspect the packages
        and bookings associated with each manager. This placeholder is replaced by the
        real implementation in Stage 2.
      </p>
    </main>
  );
}
