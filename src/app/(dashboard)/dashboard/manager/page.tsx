import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catering Manager Dashboard Overview",
};

/**
 * Catering Manager Dashboard Overview — placeholder page (skeleton only).
 *
 * Total packages, booking requests, confirmed bookings, completed events, total revenue, completed events awaiting payment and the payment and revenue overview.
 *
 * Requirements: FR-060
 * Planned in: Stage 6 (see feastora-docs/development-roadmap.md).
 */
export default function ManagerDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 6 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">
        Catering Manager Dashboard Overview
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Total packages, booking requests, confirmed bookings, completed events, total
        revenue, completed events awaiting payment and the payment and revenue overview.
        This placeholder is replaced by the real implementation in Stage 6.
      </p>
    </main>
  );
}
