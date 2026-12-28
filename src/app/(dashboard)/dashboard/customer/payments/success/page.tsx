"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  getBookingPayment,
  type BookingPaymentState,
} from "@/services/payment.service";
import { cn } from "@/lib/utils";

function formatAmount(amount: number, currency: string): string {
  const code = (currency || "BDT").toUpperCase();
  if (code === "BDT") return `৳${amount.toLocaleString("en-US")}`;
  if (code === "USD") return `$${amount.toLocaleString("en-US")}`;
  return `${amount.toLocaleString("en-US")} ${code}`;
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

/** Poll interval while the webhook is still in flight. */
const POLL_MS = 3_000;
/** Give up auto-polling after ~1 minute and let the customer refresh. */
const MAX_POLLS = 20;

type Phase =
  | { kind: "checking" }
  | { kind: "paid"; state: BookingPaymentState }
  | { kind: "processing"; state: BookingPaymentState }
  | { kind: "no-payment"; state: BookingPaymentState }
  | { kind: "error"; message: string };

/**
 * Stripe Checkout return page — SUCCESS.
 *
 * Reaching this URL is NOT proof of payment: the page hands the
 * `session_id` Stripe echoed back to the API, which proves that session
 * belongs to this booking and reports the status recorded in MongoDB.
 * Only the signed Stripe webhook can flip a booking to Paid, so while the
 * webhook is in flight the page honestly shows "processing" and keeps
 * asking the server until it confirms.
 */
function SuccessContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("booking_id");
  const sessionId = searchParams.get("session_id") ?? undefined;

  const [phase, setPhase] = useState<Phase>({ kind: "checking" });
  const [attempt, setAttempt] = useState(0);
  const pollsRef = useRef(0);
  const settledRef = useRef(false);

  const verify = useCallback(
    (signal: AbortSignal) => {
      // A missing booking id is handled at render time (early return below);
      // everything here is asynchronous so no setState runs inside the effect.
      if (!bookingId) return;
      getBookingPayment(bookingId, sessionId, signal)
        .then((state) => {
          if (signal.aborted) return;
          if (state.payment?.status === "Paid") {
            settledRef.current = true;
            setPhase({ kind: "paid", state });
          } else if (state.payment) {
            setPhase({ kind: "processing", state });
          } else {
            setPhase({ kind: "no-payment", state });
          }
        })
        .catch((err: unknown) => {
          if (signal.aborted || err instanceof DOMException) return;
          setPhase({
            kind: "error",
            message:
              err instanceof Error
                ? err.message
                : "Could not verify the payment status.",
          });
        });
    },
    [bookingId, sessionId],
  );

  // Verify once, then keep polling until the webhook marks it Paid.
  useEffect(() => {
    const controller = new AbortController();
    verify(controller.signal);

    const interval = window.setInterval(() => {
      if (settledRef.current || controller.signal.aborted) {
        window.clearInterval(interval);
        return;
      }
      pollsRef.current += 1;
      if (pollsRef.current > MAX_POLLS) {
        window.clearInterval(interval);
        return;
      }
      verify(controller.signal);
    }, POLL_MS);

    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [verify, attempt]);

  const retry = () => {
    settledRef.current = false;
    pollsRef.current = 0;
    setPhase({ kind: "checking" });
    setAttempt((a) => a + 1);
  };

  // Render-time guard (no effect, no setState): a link without a booking
  // reference cannot be looked up at all.
  if (!bookingId) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-2xl border border-amber-500/30 border-t-2 border-t-amber-500 bg-neutral-950 p-8 text-center">
        <AlertTriangle
          className="mx-auto h-12 w-12 text-amber-400"
          aria-hidden="true"
        />
        <h1 className="mt-4 font-heading text-2xl font-semibold text-white">
          Missing booking reference
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-400">
          This confirmation link is missing its booking reference, so the payment
          cannot be looked up. Your cards were not charged twice — open Payments to
          see the invoice state.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard/customer/payments"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
          >
            Go to Payments
          </Link>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
          >
            My bookings
          </Link>
        </div>
      </div>
    );
  }

  const state = "state" in phase ? phase.state : null;
  const booking = state?.booking;
  const paid = phase.kind === "paid";

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div
        className={cn(
          "rounded-2xl border bg-neutral-950 p-6 sm:p-8",
          paid
            ? "border-emerald-500/30 border-t-2 border-t-emerald-500"
            : phase.kind === "error" || phase.kind === "no-payment"
              ? "border-amber-500/30 border-t-2 border-t-amber-500"
              : "border-white/10 border-t-2 border-t-red-600",
        )}
      >
        <div className="flex flex-col items-center text-center">
          {phase.kind === "checking" ? (
            <Loader2 className="h-12 w-12 animate-spin text-red-500" aria-hidden="true" />
          ) : paid ? (
            <CheckCircle2
              className="h-12 w-12 text-emerald-400"
              aria-hidden="true"
            />
          ) : phase.kind === "error" || phase.kind === "no-payment" ? (
            <AlertTriangle className="h-12 w-12 text-amber-400" aria-hidden="true" />
          ) : (
            <Clock className="h-12 w-12 text-amber-400" aria-hidden="true" />
          )}

          <h1 className="mt-4 font-heading text-2xl font-semibold text-white sm:text-3xl">
            {phase.kind === "checking"
              ? "Confirming your payment…"
              : paid
                ? "Payment confirmed"
                : phase.kind === "processing"
                  ? "Payment processing"
                  : phase.kind === "no-payment"
                    ? "No payment found"
                    : "Could not verify payment"}
          </h1>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-400">
            {phase.kind === "checking" &&
              "Asking our server to verify this checkout with Stripe. This takes a few seconds."}
            {paid &&
              "Our server verified this transaction with Stripe. Your invoice is settled in full."}
            {phase.kind === "processing" &&
              "Stripe has your payment and our server is waiting for its confirmation. This usually clears within seconds — please keep this page open and do not pay again."}
            {phase.kind === "no-payment" &&
              "We could not find a transaction for this checkout yet. If your card was charged it will be confirmed automatically — do not pay twice."}
            {phase.kind === "error" && phase.message}
          </p>

          {phase.kind === "processing" && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Waiting for Stripe&apos;s webhook confirmation…
            </div>
          )}

          {paid && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Paid · {booking ? formatAmount(booking.totalAmount, booking.currency) : ""}
            </div>
          )}
        </div>

        {booking && (
          <dl className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-black/50 p-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-neutral-500">Booking reference</dt>
              <dd className="mt-1 font-mono font-semibold text-white">
                {booking.bookingRef}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">Package</dt>
              <dd className="mt-1 font-semibold text-white">
                {booking.packageTitle || "Catering Package"}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">Event date</dt>
              <dd className="mt-1 font-semibold text-white">{booking.eventDate}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Amount</dt>
              <dd className="mt-1 font-semibold text-white tabular-nums">
                {formatAmount(booking.totalAmount, booking.currency)}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">Payment status</dt>
              <dd
                className={cn(
                  "mt-1 font-semibold",
                  paid ? "text-emerald-300" : "text-amber-300",
                )}
              >
                {paid ? "Paid" : "Processing"}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">Transaction</dt>
              <dd className="mt-1 font-mono font-semibold text-neutral-300">
                {state?.payment?.transactionId ?? "—"}
              </dd>
            </div>
            {paid && state?.payment?.paidAt && (
              <div className="sm:col-span-2">
                <dt className="text-neutral-500">Paid at</dt>
                <dd className="mt-1 font-semibold text-white">
                  {formatDate(state.payment.paidAt)}
                </dd>
              </div>
            )}
          </dl>
        )}

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-[11px] leading-relaxed text-neutral-400">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-500" aria-hidden="true" />
          <span>
            A booking is only marked <strong className="text-neutral-200">Paid</strong>{" "}
            after our server verifies Stripe&apos;s signed webhook — never from this
            page load alone.
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {!paid && (
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Check status again
            </button>
          )}
          <Link
            href="/dashboard/customer/payments"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-neutral-200 transition-colors hover:border-white/30 hover:text-white"
          >
            Go to Payments
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
          >
            My bookings
          </Link>
        </div>
      </div>

      <p className="text-center text-[11px] text-neutral-500">
        Card details are entered on Stripe&apos;s hosted checkout — Feastora never sees or
        stores them.
      </p>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-2xl animate-pulse space-y-6">
          <div className="h-72 rounded-2xl border border-white/10 bg-neutral-950" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
