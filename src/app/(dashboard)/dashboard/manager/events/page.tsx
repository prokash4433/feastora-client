import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Confirmed Events",
};

/**
 * Confirmed Events — placeholder page (skeleton only).
 *
 * Confirmed events grouped as upcoming, ongoing and completed with the status workflow Confirmed, Preparation, In Progress, Completed.
 *
 * Requirements: FR-066, FR-067
 * Planned in: Stage 4 (see feastora-docs/development-roadmap.md).
 */
export default function ManagerEventsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 4 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Confirmed Events</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Confirmed events grouped as upcoming, ongoing and completed with the status
        workflow Confirmed, Preparation, In Progress, Completed. This placeholder is
        replaced by the real implementation in Stage 4.
      </p>
    </main>
  );
}
