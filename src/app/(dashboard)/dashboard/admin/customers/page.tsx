import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage Customers",
};

/**
 * Manage Customers — placeholder page (skeleton only).
 *
 * List and search registered customers, view individual information and change roles.
 *
 * Requirements: FR-072
 * Planned in: Stage 2 (see feastora-docs/development-roadmap.md).
 */
export default function AdminCustomersPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 2 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Manage Customers</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        List and search registered customers, view individual information and change
        roles. This placeholder is replaced by the real implementation in Stage 2.
      </p>
    </main>
  );
}
