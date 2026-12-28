import { api } from "@/lib/api-client";

/**
 * Payment endpoints (Stripe — decision OPEN-01), backed by
 * `feastora-server/src/modules/payments` (FR-081–FR-086).
 *
 * Rules baked into this client:
 *  - NEVER send a price, total or currency: the server recomputes every
 *    amount from MongoDB, so a manipulated request changes nothing.
 *  - NEVER treat the Stripe redirect (`?payment=success`) as proof of
 *    payment — after returning we ask the API for the *server-verified*
 *    state (`getBookingPayment`) and render whatever IT says.
 *  - The webhook (`POST /payments/webhook`) is server-to-server only and is
 *    never called from here.
 */

/** Why the Pay button is unavailable for a booking. */
export type PaymentBlockedReason =
  | "BOOKING_NOT_FOUND"
  | "BOOKING_NOT_CONFIRMED"
  | "BOOKING_NOT_ACTIVE"
  | "ALREADY_PAID"
  | null;

/**
 * Booking states in which the invoice is due — mirrors the server rule in
 * `feastora-server/src/config/payment.ts`. Payment unlocks the moment the
 * catering manager accepts the booking (`Confirmed`) and stays open through
 * the event workflow. This list only drives WHAT WE SHOW; the API enforces
 * the same rule independently.
 */
export const PAYABLE_BOOKING_STATUSES = [
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
] as const;

/** Client-side mirror of the server's checkout gate (display decisions only). */
export function isPayableBookingStatus(status: string): boolean {
  return (PAYABLE_BOOKING_STATUSES as readonly string[]).includes(status);
}

export interface CheckoutSessionResult {
  bookingId: string;
  /** Unique app-level transaction id for this attempt (FR-083). */
  transactionId: string;
  sessionId: string;
  /** Stripe-hosted Checkout URL — redirect the browser here. */
  url: string;
  amount: number;
  currency: string;
  /** True when an in-flight session was reused instead of recreated. */
  reused: boolean;
}

export interface PaymentSummary {
  id: string;
  transactionId: string;
  bookingId: string;
  packageTitle: string;
  /** Snapshotted at checkout so the receipt can never drift (FR-083). */
  guestCount?: number;
  pricePerPerson?: number;
  /** Denormalised onto the row for manager/admin tables (may be empty). */
  customerName?: string;
  customerEmail?: string;
  managerName?: string;
  amount: number;
  amountMinor: number;
  currency: string;
  status: "Pending" | "Paid" | "Failed" | "Refunded";
  /** `stripe` today — kept so receipts can name the provider. */
  provider?: string;
  /** Stripe Checkout Session id (`cs_…`) — the provider reference. */
  stripeSessionId?: string;
  /** Stripe Payment Intent id (`pi_…`), present once the payment settled. */
  stripePaymentIntentId?: string;
  paymentMethod?: string;
  failureReason?: string;
  paidAt?: string;
  refundedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingPaymentState {
  booking: {
    id: string;
    bookingRef: string;
    bookingStatus: string;
    paymentStatus: string;
    eventDate: string;
    guestCount: number;
    packageId: string;
    packageTitle: string;
    pricePerPerson: number;
    totalAmount: number;
    currency: string;
    createdAt: string;
  };
  canPay: boolean;
  reason: PaymentBlockedReason;
  payment: PaymentSummary | null;
}

export interface PaymentHistoryPage {
  items: PaymentSummary[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface AwaitingPaymentBooking {
  bookingId: string;
  bookingRef: string;
  packageTitle: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  eventDate: string;
  guestCount: number;
  amount: number;
  currency: string;
  bookingStatus: string;
  paymentStatus: string;
}

export interface ManagerPaymentsResult {
  items: PaymentSummary[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  summary: {
    totalRevenue: number;
    paidCount: number;
    pendingAmount: number;
    pendingCount: number;
    /** Completed events whose invoice is still outstanding. */
    completedCount: number;
    awaitingPaymentCount: number;
    awaitingPaymentAmount: number;
  };
  pendingPayments: AwaitingPaymentBooking[];
  recentTransactions: PaymentSummary[];
}

/**
 * Start the single Stripe transaction for an ACCEPTED booking
 * (`Confirmed` → `Completed`). Only `bookingId` travels — the server owns
 * the amount.
 */
export function createCheckoutSession(
  bookingId: string,
  signal?: AbortSignal,
): Promise<CheckoutSessionResult> {
  return api.post<CheckoutSessionResult>(
    "/payments/create-checkout-session",
    { bookingId },
    { auth: true, ...(signal ? { signal } : {}) },
  );
}

/**
 * Server-verified payment state for one booking. Pass the `session_id`
 * echoed back by Stripe so the API can prove that session belongs to this
 * booking before it reports anything.
 */
export function getBookingPayment(
  bookingId: string,
  sessionId?: string,
  signal?: AbortSignal,
): Promise<BookingPaymentState> {
  const query = sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : "";
  return api.get<BookingPaymentState>(`/payments/booking/${bookingId}${query}`, {
    auth: true,
    ...(signal ? { signal } : {}),
  });
}

/** The signed-in customer's transaction history (newest first). */
export function myPayments(
  params: { page?: number; limit?: number } = {},
  signal?: AbortSignal,
): Promise<PaymentHistoryPage> {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));
  const query = search.toString();
  return api.get<PaymentHistoryPage>(`/payments/history${query ? `?${query}` : ""}`, {
    auth: true,
    ...(signal ? { signal } : {}),
  });
}

/**
 * Manager payment view (FR-068): revenue, awaiting-payment bookings and
 * recent transactions — scoped by the API to this manager's own bookings.
 */
export function managerPayments(
  params: { page?: number; limit?: number; status?: string; q?: string } = {},
  signal?: AbortSignal,
): Promise<ManagerPaymentsResult> {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));
  if (params.status) search.set("status", params.status);
  if (params.q) search.set("q", params.q);
  const query = search.toString();
  return api.get<ManagerPaymentsResult>(`/payments/manager${query ? `?${query}` : ""}`, {
    auth: true,
    ...(signal ? { signal } : {}),
  });
}
