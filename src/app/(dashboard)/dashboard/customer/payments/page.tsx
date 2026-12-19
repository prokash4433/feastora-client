import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payment History",
};

/**
 * Payment History — placeholder page (skeleton only).
 *
 * Chronological list of the customer transactions with amounts, methods and transaction statuses.
 *
 * Requirements: FR-052, FR-085
 * Planned in: Stage 5 (see feastora-docs/development-roadmap.md).
 */
export default function CustomerPaymentsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 5 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Payment History</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Chronological list of the customer transactions with amounts, methods and
        transaction statuses. This placeholder is replaced by the real implementation in
        Stage 5.
      </p>
    </main>
  );
}
