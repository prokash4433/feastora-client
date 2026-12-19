import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Booking Request Details",
};

/**
 * Booking Request Details — placeholder page (skeleton only).
 *
 * Complete request detail including the selected package, its fixed price and included menu items. The package price cannot be changed here.
 *
 * Requirements: FR-064, FR-065
 * Planned in: Stage 4 (see feastora-docs/development-roadmap.md).
 */
export default function ManagerBookingDetailsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 4 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">
        Booking Request Details
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Complete request detail including the selected package, its fixed price and
        included menu items. The package price cannot be changed here. This placeholder is
        replaced by the real implementation in Stage 4.
      </p>
    </main>
  );
}
