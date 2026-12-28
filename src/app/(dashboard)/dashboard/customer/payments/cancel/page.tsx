"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, CreditCard, Info, XCircle } from "lucide-react";
import {
  getBookingPayment,
  type BookingPaymentState,
} from "@/services/payment.service";

function formatAmount(amount: number, currency: string): string {
  const code = (currency || "BDT").toUpperCase();
  if (code === "BDT") return `৳${amount.toLocaleString("en-US")}`;
  if (code === "USD") return `$${amount.toLocaleString("en-US")}`;
  return `${amount.toLocaleString("en-US")} ${code}`;
}

/**
 * Stripe Checkout return page — CANCEL.
 *
 * Nothing was charged: the booking keeps its `Completed` status, the
 * payment stays `Unpaid`, and the customer can retry from the dashboard
 * whenever they like. No API call mutates anything from here.
 */
function CancelContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("booking_id");

  const [state, setState] = useState<BookingPaymentState | null>(null);

  useEffect(() => {
    if (!bookingId) return;
    const controller = new AbortController();
    // Read-only: used purely to show WHICH invoice the customer backed out
    // of. The API re-checks ownership before answering.
    getBookingPayment(bookingId, undefined, controller.signal)
      .then((next) => {
        if (!controller.signal.aborted) setState(next);
      })
      .catch(() => {
        // The message below is still accurate without the booking details.
      });
    return () => controller.abort();
  }, [bookingId]);

  const booking = state?.booking;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div className="rounded-2xl border border-white/10 border-t-2 border-t-amber-500 bg-neutral-950 p-6 text-center sm:p-8">
        <XCircle className="mx-auto h-12 w-12 text-amber-400" aria-hidden="true" />

        <h1 className="mt-4 font-heading text-2xl font-semibold text-white sm:text-3xl">
          Payment cancelled
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-400">
          You left the Stripe checkout before confirming —{" "}
          <strong className="text-neutral-200">no charge was made</strong>. Your booking
          is untouched and you can retry the payment whenever you are ready.
        </p>

        {booking && (
          <dl className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/50 p-4 text-left text-xs">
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
              <dt className="text-neutral-500">Booking status</dt>
              <dd className="mt-1 font-semibold text-white">{booking.bookingStatus}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Amount still due</dt>
              <dd className="mt-1 font-semibold text-red-400 tabular-nums">
                {formatAmount(booking.totalAmount, booking.currency)}
              </dd>
            </div>
          </dl>
        )}

        <div className="mx-auto mt-4 flex max-w-md items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left text-[11px] leading-relaxed text-neutral-400">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-500" aria-hidden="true" />
          <span>
            Payment status stays <strong className="text-neutral-200">Unpaid</strong>{" "}
            until you complete a checkout and our server verifies Stripe&apos;s webhook.
            Nothing needs to be undone — there is nothing to refund.
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/customer/payments"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
          >
            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
            Retry payment
          </Link>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-5 py-2.5 text-xs font-semibold text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            My bookings
          </Link>
        </div>
      </div>

      <p className="text-center text-[11px] text-neutral-500">
        Nothing was charged — you were never billed for leaving the checkout page.
      </p>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-2xl animate-pulse space-y-6">
          <div className="h-64 rounded-2xl border border-white/10 bg-neutral-950" />
        </div>
      }
    >
      <CancelContent />
    </Suspense>
  );
}
