import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage All Bookings",
};

/**
 * Manage All Bookings — placeholder page (skeleton only).
 *
 * Platform-wide bookings with search by customer name and filters by manager, event date, payment status and booking status, plus issue handling.
 *
 * Requirements: FR-075
 * Planned in: Stage 4 (see feastora-docs/development-roadmap.md).
 */
export default function AdminBookingsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 4 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Manage All Bookings</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Platform-wide bookings with search by customer name and filters by manager, event
        date, payment status and booking status, plus issue handling. This placeholder is
        replaced by the real implementation in Stage 4.
      </p>
    </main>
  );
}
