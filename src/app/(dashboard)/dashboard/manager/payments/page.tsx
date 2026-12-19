import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payment and Revenue Overview",
};

/**
 * Payment and Revenue Overview — placeholder page (skeleton only).
 *
 * Payment records for the manager bookings: amounts, methods, transaction status, received revenue, pending payments and completed bookings awaiting payment.
 *
 * Requirements: FR-068
 * Planned in: Stage 5 (see feastora-docs/development-roadmap.md).
 */
export default function ManagerPaymentsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 5 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">
        Payment and Revenue Overview
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Payment records for the manager bookings: amounts, methods, transaction status,
        received revenue, pending payments and completed bookings awaiting payment. This
        placeholder is replaced by the real implementation in Stage 5.
      </p>
    </main>
  );
}
