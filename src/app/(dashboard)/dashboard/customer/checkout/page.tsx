"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Info,
  Loader2,
  Lock,
  Minus,
  Plus,
  RefreshCw,
} from "lucide-react";
import { createBooking, type BookingCreatedRecord } from "@/services/booking.service";
import { getPackageById } from "@/services/package.service";
import {
  createCheckoutSession,
  getBookingPayment,
  type BookingPaymentState,
} from "@/services/payment.service";
import type { PackageDetail } from "@/types/package";

function formatAmount(amount: number, currency: string): string {
  const code = (currency || "BDT").toUpperCase();
  if (code === "BDT") return `৳${amount.toLocaleString("en-US")}`;
  if (code === "USD") return `$${amount.toLocaleString("en-US")}`;
  return `${amount.toLocaleString("en-US")} ${code}`;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * The single "payment page" of the customer dashboard.
 *
 * Two entry points, one connected flow:
 *  - `?packageId=…`  — "Book This Package": review the server-priced package,
 *    submit the booking request (NO charge — nothing is due before the
 *    service is delivered), then jump to Payments.
 *  - `?bookingId=…`  — a **Completed**, unpaid booking: show the invoice and
 *    the Pay Now button, which hands off to Stripe Checkout. The amount is
 *    recomputed by the API from MongoDB; nothing here can set a price.
 */
function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const packageId = searchParams.get("packageId");
  const bookingId = searchParams.get("bookingId");

  // ---------------- Package mode (booking request) ----------------
  const [pkg, setPkg] = useState<PackageDetail | null>(null);
  const [pkgLoading, setPkgLoading] = useState(Boolean(packageId));
  const [pkgError, setPkgError] = useState<string | null>(null);

  // "Book This Package" carries the date/guests already chosen on the
  // package page so the customer does not have to type them twice.
  const [eventDate, setEventDate] = useState(() => searchParams.get("date") ?? "");
  const [guestCount, setGuestCount] = useState(() => {
    const raw = Number(searchParams.get("guests") ?? "");
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  });
  const [eventLocation, setEventLocation] = useState("");
  const [eventType, setEventType] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<BookingCreatedRecord | null>(null);

  // ---------------- Booking mode (pay after completion) ----------------
  const [paymentState, setPaymentState] = useState<BookingPaymentState | null>(null);
  const [bookingLoading, setBookingLoading] = useState(Boolean(bookingId));
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  useEffect(() => {
    if (!packageId) return;
    const controller = new AbortController();
    // `pkgLoading` starts true when a packageId is present — no synchronous
    // setState here (react-hooks/set-state-in-effect).
    getPackageById(packageId, controller.signal)
      .then((detail) => {
        setPkg(detail);
        setGuestCount((prev) => prev || detail.minGuestCount);
        setEventType((prev) => prev || detail.category.name);
        setPkgError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setPkgError(err instanceof Error ? err.message : "Could not load this package.");
      })
      .finally(() => setPkgLoading(false));
    return () => controller.abort();
  }, [packageId]);

  useEffect(() => {
    if (!bookingId) return;
    const controller = new AbortController();
    getBookingPayment(bookingId, undefined, controller.signal)
      .then((state) => {
        setPaymentState(state);
        setBookingError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setBookingError(
          err instanceof Error ? err.message : "Could not load this booking.",
        );
      })
      .finally(() => setBookingLoading(false));
    return () => controller.abort();
  }, [bookingId]);

  const minDate = useMemo(() => todayIso(), []);
  const estimatedTotal = pkg ? pkg.pricePerPerson * guestCount : 0;

  const handleGuestInput = (raw: string) => {
    if (!pkg) return;
    if (raw === "") {
      setGuestCount(pkg.minGuestCount);
      return;
    }
    const parsed = Math.floor(Number(raw));
    if (!Number.isFinite(parsed)) return;
    setGuestCount(Math.min(10000, Math.max(1, parsed)));
  };

  const handleSubmitBooking = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!pkg || !packageId) return;
    setFormError(null);

    if (!eventDate) {
      setFormError("Please select your event date.");
      return;
    }
    if (eventDate < minDate) {
      setFormError("Event date must be today or a future date.");
      return;
    }
    if (guestCount < pkg.minGuestCount) {
      setFormError(`Minimum guest requirement for this package is ${pkg.minGuestCount}.`);
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBooking({
        packageId,
        eventDate,
        guestCount,
        ...(eventLocation.trim() ? { eventLocation: eventLocation.trim() } : {}),
        ...(eventType.trim() ? { eventType: eventType.trim() } : {}),
        ...(specialInstructions.trim()
          ? { specialInstructions: specialInstructions.trim() }
          : {}),
      });
      setCreated(booking);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not submit your booking request.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePay = async () => {
    if (!bookingId) return;
    setPayError(null);
    setPaying(true);
    try {
      const session = await createCheckoutSession(bookingId);
      window.location.assign(session.url);
    } catch (err) {
      setPayError(err instanceof Error ? err.message : "Could not start checkout.");
      setPaying(false);
    }
  };

  // ---------------- Render ----------------
  if (!packageId && !bookingId) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-neutral-950 p-10 text-center">
        <Info className="mx-auto h-8 w-8 text-neutral-500" />
        <p className="mt-3 text-sm font-medium text-neutral-300">
          Choose a catering package to continue.
        </p>
        <Link
          href="/dashboard/customer/packages"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
        >
          Browse packages
        </Link>
      </div>
    );
  }

  if (pkgLoading || bookingLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl animate-pulse space-y-6">
        <div className="h-10 w-72 rounded-xl bg-neutral-900" />
        <div className="h-72 rounded-2xl border border-white/10 bg-neutral-950" />
      </div>
    );
  }

  if (pkgError || bookingError) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-2xl border border-red-500/30 bg-red-950/20 p-8 text-center">
        <p className="text-sm font-semibold text-white">{pkgError || bookingError}</p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/dashboard/customer/packages"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to packages
          </Link>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ----- Booking confirmation (after a submitted request) -----
  if (created) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <div className="rounded-2xl border border-emerald-500/30 bg-neutral-950 p-8">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-emerald-400" />
            <div>
              <h2 className="font-heading text-xl font-semibold text-white">
                Booking request sent
              </h2>
              <p className="text-xs text-neutral-400">
                Ref{" "}
                <span className="font-mono text-emerald-300">{created.bookingRef}</span>
              </p>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/50 p-4 text-xs">
            <div>
              <dt className="text-neutral-500">Package</dt>
              <dd className="mt-1 font-semibold text-white">
                {created.packageSnapshot?.name}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">Event date</dt>
              <dd className="mt-1 font-semibold text-white">{created.eventDate}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Guests</dt>
              <dd className="mt-1 font-semibold text-white">{created.guestCount}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Total (server-calculated)</dt>
              <dd className="mt-1 font-semibold text-red-400">
                {formatAmount(created.totalAmount, created.currency)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-neutral-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
            <span>
              No payment has been charged. The caterer reviews your request first — you
              pay the full amount in one Stripe checkout{" "}
              <strong className="text-white">as soon as the booking is confirmed</strong>.
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard/customer/payments"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Go to Payments
            </Link>
            <Link
              href="/dashboard/customer/bookings"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:border-white/30"
            >
              View my bookings
            </Link>
            <button
              type="button"
              onClick={() => router.push("/dashboard/customer/packages")}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-neutral-300 hover:text-white"
            >
              Browse more packages
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ----- Booking mode: pay an invoice after completion -----
  if (bookingId && paymentState) {
    const { booking, canPay, reason, payment } = paymentState;
    const isPaid = booking.paymentStatus === "Paid" || payment?.status === "Paid";

    return (
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <Link
          href="/dashboard/customer/payments"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Payments
        </Link>

        <div className="rounded-2xl border border-white/10 border-t-2 border-t-red-600 bg-neutral-950 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-white">
                {booking.packageTitle || "Catering Package"}
              </h2>
              <p className="mt-1 text-xs text-neutral-400">
                Booking {booking.bookingRef} · Event {booking.eventDate}
              </p>
            </div>
            <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-neutral-200">
              {booking.bookingStatus}
            </span>
          </div>

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Price per person</span>
              <span className="font-semibold text-white tabular-nums">
                {formatAmount(booking.pricePerPerson, booking.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Guests</span>
              <span className="font-semibold text-white tabular-nums">
                {booking.guestCount}
              </span>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-black p-4">
              <p className="text-xs text-neutral-400">Total amount due</p>
              <p className="mt-1 font-heading text-2xl font-bold text-red-500 tabular-nums">
                {formatAmount(booking.totalAmount, booking.currency)}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Payment status</span>
              <span className="font-semibold text-white">
                {isPaid ? "Paid" : "Awaiting Payment"}
              </span>
            </div>
          </div>

          {payError && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-500/35 bg-red-950/35 px-3 py-2 text-xs text-red-200"
            >
              {payError}
            </p>
          )}

          <div className="mt-6">
            {canPay ? (
              <button
                type="button"
                onClick={handlePay}
                disabled={paying}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
              >
                {paying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                Pay {formatAmount(booking.totalAmount, booking.currency)} with Stripe
              </button>
            ) : isPaid ? (
              <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Paid in full
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-red-950/60 px-4 py-3 text-sm font-semibold text-red-200/80">
                  <Lock className="h-4 w-4" />
                  Payment not available yet
                </div>
                <p className="text-center text-[11px] leading-relaxed text-neutral-400">
                  {reason === "BOOKING_NOT_ACTIVE"
                    ? "This booking was rejected or cancelled, so no payment is due."
                    : "Payment unlocks once your catering manager marks the event Completed."}
                </p>
              </div>
            )}
          </div>

          {payment && payment.status !== "Paid" && (
            <p className="mt-3 text-center text-[11px] text-neutral-500">
              Latest attempt {payment.transactionId} · {payment.status}
              {payment.failureReason ? ` · ${payment.failureReason}` : ""}
            </p>
          )}
        </div>

        <p className="text-center text-[11px] text-neutral-500">
          Card details are entered on Stripe&apos;s hosted checkout — Feastora never sees
          or stores them.
        </p>
      </div>
    );
  }

  // ----- Package mode: booking request form -----
  if (pkg) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <Link
          href={`/packages/${pkg.id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to package
        </Link>

        <div>
          <h2 className="font-heading text-2xl font-semibold text-white">
            Book {pkg.name}
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Review the price, confirm your event details and send the request.{" "}
            <strong className="text-white">No payment now</strong> — nothing is
            charged until the service is delivered and your Catering Manager
            marks the event Completed.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <form
            onSubmit={handleSubmitBooking}
            className="space-y-5 rounded-2xl border border-white/10 bg-neutral-950 p-6 lg:col-span-7"
          >
            <div>
              <label
                htmlFor="checkout-date"
                className="mb-1.5 block text-xs font-medium text-neutral-400"
              >
                Event date
              </label>
              <input
                id="checkout-date"
                type="date"
                min={minDate}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-black/80 px-3.5 text-sm text-white outline-none transition-all [color-scheme:dark] hover:border-red-500/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-guests"
                className="mb-1.5 block text-xs font-medium text-neutral-400"
              >
                Number of guests (min {pkg.minGuestCount})
              </label>
              <div className="flex h-11 overflow-hidden rounded-xl border border-white/10 bg-black/80 transition-all focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/25">
                <button
                  type="button"
                  aria-label="Decrease guests"
                  disabled={guestCount <= pkg.minGuestCount}
                  onClick={() =>
                    setGuestCount((p) => Math.max(pkg.minGuestCount, p - 10))
                  }
                  className="h-full w-11 shrink-0 text-red-500 hover:bg-red-600/15 disabled:opacity-35"
                >
                  <Minus className="mx-auto h-4 w-4" />
                </button>
                <input
                  id="checkout-guests"
                  type="number"
                  inputMode="numeric"
                  min={pkg.minGuestCount}
                  max={10000}
                  value={guestCount}
                  onChange={(e) => handleGuestInput(e.target.value)}
                  onBlur={() => {
                    if (guestCount < pkg.minGuestCount) setGuestCount(pkg.minGuestCount);
                  }}
                  className="w-full min-w-0 bg-transparent text-center text-sm font-semibold text-white outline-none tabular-nums"
                />
                <button
                  type="button"
                  aria-label="Increase guests"
                  onClick={() => setGuestCount((p) => Math.min(10000, p + 10))}
                  className="h-full w-11 shrink-0 text-red-500 hover:bg-red-600/15"
                >
                  <Plus className="mx-auto h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="checkout-location"
                className="mb-1.5 block text-xs font-medium text-neutral-400"
              >
                Event location
              </label>
              <input
                id="checkout-location"
                type="text"
                maxLength={200}
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                placeholder="e.g. Gulshan Club, Dhaka"
                className="h-11 w-full rounded-xl border border-white/10 bg-black/80 px-3.5 text-sm text-white placeholder:text-neutral-600 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-type"
                className="mb-1.5 block text-xs font-medium text-neutral-400"
              >
                Event type
              </label>
              <input
                id="checkout-type"
                type="text"
                maxLength={100}
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-black/80 px-3.5 text-sm text-white outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-notes"
                className="mb-1.5 block text-xs font-medium text-neutral-400"
              >
                Special instructions (optional)
              </label>
              <textarea
                id="checkout-notes"
                rows={3}
                maxLength={1000}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Dietary preferences, spice levels, venue access notes…"
                className="w-full rounded-xl border border-white/10 bg-black/80 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
              />
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/35 bg-red-950/35 px-3 py-2 text-xs text-red-200"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Booking Request
            </button>
          </form>

          <aside className="rounded-2xl border border-white/10 bg-neutral-950 p-6 lg:col-span-5">
            <p className="text-xs uppercase tracking-wider text-neutral-500">
              Order summary
            </p>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Package</span>
                <span className="font-semibold text-white">{pkg.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Price per person</span>
                <span className="font-semibold text-white tabular-nums">
                  {formatAmount(pkg.pricePerPerson, pkg.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Guests</span>
                <span className="font-semibold text-white tabular-nums">
                  {guestCount}
                </span>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-black p-4">
                <p className="text-xs text-neutral-400">Estimated total</p>
                <p className="mt-1 font-heading text-2xl font-bold text-red-500 tabular-nums">
                  {formatAmount(estimatedTotal, pkg.currency)}
                </p>
                <p className="mt-1 text-[11px] text-neutral-500">
                  Confirmed server-side when you submit — you cannot be charged more or
                  less than this.
                </p>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-[11px] leading-relaxed text-neutral-400">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Payment is due{" "}
                  <strong className="text-neutral-200">once your booking is confirmed</strong>{" "}
                  in a single Stripe checkout. Nothing is charged now.
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return null;
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-5xl animate-pulse space-y-6">
          <div className="h-10 w-72 rounded-xl bg-neutral-900" />
          <div className="h-72 rounded-2xl border border-white/10 bg-neutral-950" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
