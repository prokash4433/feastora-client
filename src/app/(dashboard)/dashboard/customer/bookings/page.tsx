import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Bookings",
};

/**
 * My Bookings — placeholder page (skeleton only).
 *
 * All bookings of the logged-in customer with package name, event date, guest count, total amount, payment status and booking status, plus cancel and pay actions.
 *
 * Requirements: FR-052
 * Planned in: Stage 4 (see feastora-docs/development-roadmap.md).
 */
export default function CustomerBookingsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 4 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">My Bookings</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        All bookings of the logged-in customer with package name, event date, guest count,
        total amount, payment status and booking status, plus cancel and pay actions. This
        placeholder is replaced by the real implementation in Stage 4.
      </p>
    </main>
  );
}
