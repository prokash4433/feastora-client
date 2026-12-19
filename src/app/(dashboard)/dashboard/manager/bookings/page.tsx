import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Booking Requests",
};

/**
 * Booking Requests — placeholder page (skeleton only).
 *
 * Booking requests submitted for the manager packages with accept or reject actions and complete detail inspection.
 *
 * Requirements: FR-064, FR-065
 * Planned in: Stage 4 (see feastora-docs/development-roadmap.md).
 */
export default function ManagerBookingsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 4 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Booking Requests</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Booking requests submitted for the manager packages with accept or reject actions
        and complete detail inspection. This placeholder is replaced by the real
        implementation in Stage 4.
      </p>
    </main>
  );
}
