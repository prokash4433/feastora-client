/**
 * Payment DTOs (Stripe — decision OPEN-01).
 * Source: feastora-docs/database-design.md §2.5, requirements FR-081–FR-086.
 */

/** Payment lifecycle; transitions happen only via server verification (FR-084). */
export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded";

/** A single transaction (FR-052 history, FR-068/FR-076 overviews). */
export interface Payment {
  id: string;
  bookingId: string;
  customerId: string;
  managerId: string;
  /** App-level unique transaction id (FR-083). */
  transactionId: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  /** Snapshot of what was charged — never accepted from the client (FR-086). */
  amount: number;
  currency: string;
  status: PaymentStatus;
  /** Set only after server-side webhook verification (FR-084). */
  paidAt?: string;
  createdAt: string;
}
