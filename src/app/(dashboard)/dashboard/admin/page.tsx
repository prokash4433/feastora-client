import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard Overview",
};

/**
 * Admin Dashboard Overview — placeholder page (skeleton only).
 *
 * Total registered customers, catering managers, packages, bookings, completed events and total revenue received.
 *
 * Requirements: FR-070
 * Planned in: Stage 6 (see feastora-docs/development-roadmap.md).
 */
export default function AdminDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 6 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">
        Admin Dashboard Overview
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Total registered customers, catering managers, packages, bookings, completed
        events and total revenue received. This placeholder is replaced by the real
        implementation in Stage 6.
      </p>
    </main>
  );
}
