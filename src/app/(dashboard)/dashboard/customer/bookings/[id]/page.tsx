import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Booking Details",
};

/**
 * Booking Details — placeholder page (skeleton only).
 *
 * Full booking detail: package and menu snapshot, event date and location, guests, special instructions, amounts, booking status and payment information.
 *
 * Requirements: FR-053, FR-054
 * Planned in: Stage 4 (see feastora-docs/development-roadmap.md).
 */
export default function CustomerBookingDetailsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 4 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Booking Details</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Full booking detail: package and menu snapshot, event date and location, guests,
        special instructions, amounts, booking status and payment information. This
        placeholder is replaced by the real implementation in Stage 4.
      </p>
    </main>
  );
}
