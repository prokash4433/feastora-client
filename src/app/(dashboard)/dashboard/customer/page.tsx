import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer Dashboard Overview",
};

/**
 * Customer Dashboard Overview — placeholder page (skeleton only).
 *
 * Total bookings, pending requests, confirmed bookings, completed events, total amount paid and a recent bookings section.
 *
 * Requirements: FR-050
 * Planned in: Stage 6 (see feastora-docs/development-roadmap.md).
 */
export default function CustomerDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 6 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">
        Customer Dashboard Overview
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Total bookings, pending requests, confirmed bookings, completed events, total
        amount paid and a recent bookings section. This placeholder is replaced by the
        real implementation in Stage 6.
      </p>
    </main>
  );
}
