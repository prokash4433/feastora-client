import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage Transactions",
};

/**
 * Manage Transactions — placeholder page (skeleton only).
 *
 * All payment transactions with customer, manager, amount, method and status, platform revenue monitoring and awaiting-payment identification.
 *
 * Requirements: FR-076
 * Planned in: Stage 5 (see feastora-docs/development-roadmap.md).
 */
export default function AdminTransactionsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 5 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Manage Transactions</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        All payment transactions with customer, manager, amount, method and status,
        platform revenue monitoring and awaiting-payment identification. This placeholder
        is replaced by the real implementation in Stage 5.
      </p>
    </main>
  );
}
