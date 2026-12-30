"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Receipt,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { myBookings, type BookingCreatedRecord } from "@/services/booking.service";
import {
  createCheckoutSession,
  getBookingPayment,
  isPayableBookingStatus,
  type PaymentSummary,
} from "@/services/payment.service";
import { PaymentReceipt } from "@/components/payment/PaymentReceipt";
import { getPackageMenuItems } from "@/services/package.service";
import type { PackageMenuItem } from "@/types/package";
import Image from "next/image";

function formatBdt(amount: number): string {
  return `${amount.toLocaleString("en-US")} BDT`;
}

const PROGRESS_STEPS = [
  { statuses: ["Pending"], label: "Requested", subtitle: "Awaiting manager approval" },
  { statuses: ["Confirmed"], label: "Confirmed", subtitle: "Booking confirmed" },
  {
    // The API reports the live event under both phases; both sit on this step.
    statuses: ["Preparation", "In Progress"],
    label: "Preparing",
    subtitle: "Event preparation in progress",
  },
  { statuses: ["Completed"], label: "Completed", subtitle: "Service completed" },
] as const;

function getStepIndex(status: string): number {
  const idx = PROGRESS_STEPS.findIndex((step) =>
    (step.statuses as readonly string[]).includes(status),
  );
  return idx === -1 ? 0 : idx;
}

function CustomerBookingDetailsContent() {
  const params = useParams<{ id: string }>();
  const bookingId = params?.id;

  const [booking, setBooking] = useState<BookingCreatedRecord | null>(null);
  const [menuItems, setMenuItems] = useState<PackageMenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [paying, setPaying] = useState(false);
  const [paidPayment, setPaidPayment] = useState<PaymentSummary | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  // Once the booking is paid, load the transaction the SERVER recorded (it
  // is written only by the signed Stripe webhook) so the details can show it
  // and the receipt can be printed — never derived from a redirect URL.
  const paidNow = booking?.paymentStatus === "Paid";
  useEffect(() => {
    if (!bookingId || !paidNow) return;
    const controller = new AbortController();
    getBookingPayment(bookingId, undefined, controller.signal)
      .then((state) => setPaidPayment(state.payment))
      .catch(() => {
        /* non-blocking — the receipt button simply stays hidden */
      });
    return () => controller.abort();
  }, [bookingId, paidNow]);

  useEffect(() => {
    const controller = new AbortController();
    myBookings(controller.signal)
      .then((list) => {
        const found = list.find((b) => b.id === bookingId) ?? null;
        if (!found) {
          setError("Booking not found.");
          setLoading(false);
          return;
        }
        setBooking(found);
        setError(null);
        setLoading(false);

        if (found.packageId) {
          getPackageMenuItems(found.packageId, undefined, controller.signal)
            .then((res) => setMenuItems(res.items))
            .catch(() => {
              /* non-blocking */
            });
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load booking details.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [bookingId, attempt]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl animate-pulse space-y-6">
        <div className="h-28 rounded-2xl border border-white/10 bg-neutral-950" />
        <div className="h-28 rounded-2xl border border-white/10 bg-neutral-950" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-72 rounded-2xl border border-white/10 bg-neutral-950 lg:col-span-7" />
          <div className="h-72 rounded-2xl border border-white/10 bg-neutral-950 lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-red-500/30 bg-red-950/20 p-8 text-center">
        <p className="text-base font-semibold text-white">
          {error || "Booking not found"}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Bookings
          </Link>
          <button
            type="button"
            onClick={() => setAttempt((a) => a + 1)}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const isPending = booking.bookingStatus === "Pending";
  const isPaid = (booking.paymentStatus as string) === "Paid";
  // Pay After Service Completion: the invoice becomes due only once the
  // manager marks the booking Completed (server enforces the same rule).
  const canPay =
    isPayableBookingStatus(booking.bookingStatus as string) && !isPaid;
  const activeStep = getStepIndex(booking.bookingStatus);
  const amountPaid = isPaid ? booking.totalAmount : 0;
  const amountDue = isPaid ? 0 : booking.totalAmount;

  // Server-priced checkout: the API recomputes the amount from MongoDB and
  // returns Stripe's hosted URL — the browser never sends a price.
  const handlePay = async () => {
    setActionMsg(null);
    setPaying(true);
    try {
      const session = await createCheckoutSession(booking.id);
      window.location.assign(session.url);
    } catch (err) {
      setActionMsg(
        err instanceof Error
          ? err.message
          : "Could not start checkout. Please try again.",
      );
      setPaying(false);
    }
  };

  return (
    <>
    <div className="mx-auto w-full max-w-6xl space-y-6 print:hidden">
      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Bookings
      </Link>

      {/* Top Hero Banner — Red & Black Gradient */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-500/25 bg-gradient-to-r from-neutral-950 via-neutral-950 to-red-900/75 p-6 shadow-[0_20px_50px_-24px_rgba(220,38,38,0.45)]">
        <div className="flex items-center gap-4">
          {booking.packageSnapshot?.image && (
            <Image
              src={booking.packageSnapshot.image}
              alt={booking.packageSnapshot.name}
              width={64}
              height={64}
              className="size-16 shrink-0 rounded-xl border border-white/15 object-cover"
            />
          )}
          <div>
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              {booking.packageSnapshot?.name || "Catering Package"}
            </h2>
            <p className="mt-1 text-xs text-neutral-300">
              Booking {booking.bookingRef}, {booking.eventDate.slice(0, 10)}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_-4px_rgba(220,38,38,0.9)]">
          {booking.bookingStatus}
        </span>
      </div>

      {actionMsg && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 text-xs text-amber-200">
          {actionMsg}
        </div>
      )}

      {/* Booking and event progress */}
      <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6">
        <h3 className="font-heading text-base font-semibold text-white">
          Booking and event progress
        </h3>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PROGRESS_STEPS.map((step, index) => {
            const done = index <= activeStep;
            return (
              <div
                key={step.label}
                className="relative flex flex-col items-center text-center"
              >
                {index < PROGRESS_STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={cn(
                      "absolute left-1/2 top-2.5 hidden h-0.5 w-full sm:block",
                      index < activeStep ? "bg-red-600" : "bg-white/10",
                    )}
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 flex size-5 items-center justify-center rounded-full border",
                    done
                      ? "border-red-500 bg-red-600 shadow-[0_0_14px_rgba(220,38,38,0.85)]"
                      : "border-white/20 bg-neutral-900",
                  )}
                >
                  {done && <span className="size-2 rounded-full bg-white" />}
                </span>
                <p className="mt-2.5 text-xs font-semibold text-white">{step.label}</p>
                <p className="mt-0.5 text-[11px] text-neutral-400">{step.subtitle}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left column: Catering package + Event details */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6">
            <h3 className="font-heading text-lg font-semibold text-white">
              Catering package
            </h3>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Package name</span>
                <span className="font-semibold text-white">
                  {booking.packageSnapshot?.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Price per person</span>
                <span className="font-semibold text-white tabular-nums">
                  {formatBdt(booking.packageSnapshot?.pricePerPerson ?? 0)}
                </span>
              </div>
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="text-xs font-semibold text-neutral-300">
                Included menu items
              </p>
              {menuItems.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {menuItems.map((item) => (
                    <span
                      key={item.id}
                      className="rounded-full border border-white/15 bg-black/70 px-3 py-1 text-xs font-medium text-neutral-200"
                    >
                      {item.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-neutral-500">
                  Full 4-course menu included with this package.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6">
            <h3 className="font-heading text-lg font-semibold text-white">
              Event details
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.06] bg-black/60 p-3.5">
                <p className="text-[11px] text-neutral-500">Event date</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {booking.eventDate.slice(0, 10)}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-black/60 p-3.5">
                <p className="text-[11px] text-neutral-500">Number of guests</p>
                <p className="mt-1 text-sm font-semibold text-white tabular-nums">
                  {booking.guestCount}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-black/60 p-3.5">
                <p className="text-[11px] text-neutral-500">Location</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {booking.eventLocation || "To be confirmed"}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-black/60 p-3.5">
                <p className="text-[11px] text-neutral-500">Special instructions</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {booking.specialInstructions || "None"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Payment information */}
        <div className="rounded-2xl border border-white/10 border-t-2 border-t-red-600 bg-neutral-950 p-6 lg:col-span-5">
          <h3 className="font-heading text-lg font-semibold text-white">
            Payment information
          </h3>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Price per person</span>
              <span className="font-semibold text-white tabular-nums">
                {formatBdt(booking.packageSnapshot?.pricePerPerson ?? 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Guests</span>
              <span className="font-semibold text-white tabular-nums">
                × {booking.guestCount}
              </span>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-black p-4">
              <p className="text-xs text-neutral-400">Total booking amount</p>
              <p className="mt-1 font-heading text-2xl font-bold text-red-500 tabular-nums">
                {formatBdt(booking.totalAmount)}
              </p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-neutral-400">Booking status</span>
              <span className="font-semibold text-white">{booking.bookingStatus}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Payment status</span>
              <span className="font-semibold text-white">
                {isPaid ? "Paid" : canPay ? "Unpaid — due now" : "Awaiting completion"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Amount paid</span>
              <span className="font-semibold text-white tabular-nums">
                {formatBdt(amountPaid)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Amount due</span>
              <span className="font-semibold text-white tabular-nums">
                {formatBdt(amountDue)}
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {canPay ? (
              <button
                type="button"
                onClick={handlePay}
                disabled={paying}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60"
              >
                {paying ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                Pay Full Amount ({formatBdt(booking.totalAmount)})
              </button>
            ) : isPaid ? (
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Paid in Full
                </div>
                {paidPayment && (
                  <div className="rounded-xl border border-white/10 bg-black/60 p-4 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-neutral-400">Transaction</span>
                      <span className="truncate font-mono text-neutral-200">
                        {paidPayment.transactionId}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <span className="text-neutral-400">Paid on</span>
                      <span className="text-neutral-200">
                        {paidPayment.paidAt
                          ? new Date(paidPayment.paidAt).toLocaleString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <span className="text-neutral-400">Method</span>
                      <span className="text-neutral-200">
                        {paidPayment.paymentMethod ?? "card"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReceiptOpen(true)}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white hover:border-red-500/50 hover:bg-red-600/10"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      View / Print Receipt
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  type="button"
                  disabled
                  className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-red-950/60 px-4 py-3 text-xs font-semibold text-red-200/80"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Payment locked
                </button>
                <p className="text-[11px] leading-relaxed text-neutral-400">
                  Payment unlocks once your Catering Manager marks the event
                  Completed — nothing is charged before the service is delivered.
                </p>
              </>
            )}

            {isPending && (
              <button
                type="button"
                onClick={() =>
                  setActionMsg(
                    "Cancel request endpoint is not yet enabled on the server.",
                  )
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-600/10 px-4 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-600/20"
              >
                <XCircle className="h-4 w-4" />
                Cancel Booking Request
              </button>
            )}
          </div>
        </div>
      </div>
    </div>

    {receiptOpen && paidPayment && (
      <PaymentReceipt
        payment={paidPayment}
        bookingRef={booking.bookingRef}
        eventDate={booking.eventDate.slice(0, 10)}
        onClose={() => setReceiptOpen(false)}
      />
    )}
    </>
  );
}

export default function CustomerBookingDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl animate-pulse space-y-6">
          <div className="h-28 rounded-2xl border border-white/10 bg-neutral-950" />
          <div className="h-28 rounded-2xl border border-white/10 bg-neutral-950" />
        </div>
      }
    >
      <CustomerBookingDetailsContent />
    </Suspense>
  );
}
