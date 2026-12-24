"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Heart,
  Loader2,
  Minus,
  Plus,
  Share2,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { AUTH_ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  createBooking,
  type BookingCreatedRecord,
} from "@/services/booking.service";
import {
  getSaveStatus,
  savePackage,
  unsavePackage,
} from "@/services/package.service";
import type { PackageDetail } from "@/types/package";

function formatCurrency(amount: number, currency: string): string {
  const symbol = currency === "BDT" ? "৳" : `${currency} `;
  return `${symbol}${amount.toLocaleString("en-US")}`;
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Sticky Package Details & Booking Card (FR-040, FR-052):
 * - Price per person, Event Date, Number of Guests (enforcing package min)
 * - Live breakdown + Estimated total
 * - Functional "Book This Package" flow (no payment processing yet)
 * - Functional Save (persisted in MongoDB via Better Auth JWT) & Share buttons
 */
export function PackageBookingCard({ pkg }: { pkg: PackageDetail }) {
  const { status, user } = useAuth();
  const isAuthenticated = status === "authenticated" && user !== null;
  const unavailable = pkg.isAvailable === false;

  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState(pkg.minGuestCount);
  const [dateError, setDateError] = useState<string | null>(null);

  // Save & Share states
  const [savedState, setSavedState] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const saved = isAuthenticated ? savedState : false;
  const [feedback, setFeedback] = useState<{
    type: "info" | "success" | "error";
    text: string;
    showLogin?: boolean;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Booking request modal state (no payment processing)
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [eventLocation, setEventLocation] = useState("");
  const [eventType, setEventType] = useState(pkg.category.name);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [createdBooking, setCreatedBooking] = useState<BookingCreatedRecord | null>(
    null,
  );

  // Hydrate saved state from MongoDB when the user is signed in.
  useEffect(() => {
    if (!isAuthenticated) return;
    const controller = new AbortController();
    getSaveStatus(pkg.id, controller.signal)
      .then((res) => setSavedState(res.saved))
      .catch(() => {
        /* keep default false on transient failure */
      });
    return () => controller.abort();
  }, [isAuthenticated, pkg.id]);

  // Auto-clear transient toast feedback.
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 4500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const minDate = useMemo(() => getTodayIso(), []);
  const estimatedTotal = pkg.pricePerPerson * guestCount;
  const loginHref = `${AUTH_ROUTES.login}?next=${encodeURIComponent(`/packages/${pkg.id}`)}`;

  const decrementGuests = () => {
    setGuestCount((prev) => Math.max(pkg.minGuestCount, prev - 10));
  };

  const incrementGuests = () => {
    setGuestCount((prev) => Math.min(10000, prev + 10));
  };

  const handleGuestInput = (raw: string) => {
    if (raw === "") {
      setGuestCount(pkg.minGuestCount);
      return;
    }
    const parsed = Math.floor(Number(raw));
    if (!Number.isFinite(parsed)) return;
    setGuestCount(Math.min(10000, Math.max(1, parsed)));
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      setFeedback({
        type: "info",
        text: "Please sign in to save catering packages.",
        showLogin: true,
      });
      return;
    }

    setSaveBusy(true);
    setFeedback(null);
    try {
      if (saved) {
        await unsavePackage(pkg.id);
        setSavedState(false);
        setFeedback({ type: "success", text: "Removed from your saved packages." });
      } else {
        await savePackage(pkg.id);
        setSavedState(true);
        setFeedback({ type: "success", text: "Package saved to your account." });
      }
    } catch (cause) {
      setFeedback({
        type: "error",
        text:
          cause instanceof Error ? cause.message : "Could not update saved status.",
      });
    } finally {
      setSaveBusy(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: `${pkg.name} | Feastora`,
      text: `Check out ${pkg.name} (${formatCurrency(pkg.pricePerPerson, pkg.currency)} / person) on Feastora.`,
      url: shareUrl,
    };

    try {
      if (navigator.share && navigator.canShare?.(shareData)) {
        await navigator.share(shareData);
        setFeedback({ type: "success", text: "Shared successfully." });
        return;
      }
    } catch (error) {
      // User dismissed native share sheet — don't treat as an error.
      if (error instanceof DOMException && error.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setFeedback({ type: "success", text: "Package link copied to clipboard." });
    } catch {
      setFeedback({
        type: "error",
        text: "Could not copy the link. Please copy it from the address bar.",
      });
    }
  };

  const handleOpenBooking = () => {
    setDateError(null);
    setBookingError(null);

    if (unavailable) {
      setFeedback({
        type: "error",
        text: "This package is currently unavailable for booking.",
      });
      return;
    }

    if (!eventDate) {
      setDateError("Please select your event date first.");
      return;
    }
    if (eventDate < minDate) {
      setDateError("Event date must be today or a future date.");
      return;
    }
    if (guestCount < pkg.minGuestCount) {
      setDateError(`Minimum guest requirement is ${pkg.minGuestCount} guests.`);
      return;
    }

    if (!isAuthenticated) {
      setFeedback({
        type: "info",
        text: "Please sign in to submit a booking request.",
        showLogin: true,
      });
      return;
    }

    setCreatedBooking(null);
    setBookingModalOpen(true);
  };

  const handleSubmitBooking = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmittingBooking(true);
    setBookingError(null);

    try {
      const booking = await createBooking({
        packageId: pkg.id,
        eventDate,
        guestCount,
        ...(eventLocation.trim() ? { eventLocation: eventLocation.trim() } : {}),
        ...(eventType.trim() ? { eventType: eventType.trim() } : {}),
        ...(specialInstructions.trim()
          ? { specialInstructions: specialInstructions.trim() }
          : {}),
      });
      setCreatedBooking(booking);
    } catch (cause) {
      setBookingError(
        cause instanceof Error
          ? cause.message
          : "Could not submit your booking request. Please try again.",
      );
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <>
      <aside
        aria-label="Package pricing and booking"
        className="rounded-2xl border border-white/10 bg-gradient-to-b from-neutral-950 via-neutral-950/95 to-black p-6 shadow-[0_24px_60px_-24px_rgba(220,38,38,0.42)] lg:sticky lg:top-24"
      >
        {/* Price header */}
        <div className="flex items-baseline gap-2 border-b border-white/10 pb-5">
          <span className="font-heading text-3xl font-bold tracking-tight text-red-500 sm:text-[34px]">
            {formatCurrency(pkg.pricePerPerson, pkg.currency)}
          </span>
          <span className="text-sm text-neutral-400">per person</span>
        </div>

        {/* Inputs */}
        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="booking-event-date"
              className="mb-1.5 block text-xs font-medium text-neutral-400"
            >
              Event date
            </label>
            <input
              id="booking-event-date"
              type="date"
              min={minDate}
              value={eventDate}
              onChange={(event) => {
                setEventDate(event.target.value);
                setDateError(null);
              }}
              className="h-11 w-full rounded-xl border border-white/10 bg-black/80 px-3.5 text-sm text-white outline-none transition-all duration-200 [color-scheme:dark] hover:border-red-500/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
            />
          </div>

          <div>
            <label
              htmlFor="booking-guest-count"
              className="mb-1.5 block text-xs font-medium text-neutral-400"
            >
              Number of guests (min {pkg.minGuestCount})
            </label>
            <div className="flex h-11 items-center overflow-hidden rounded-xl border border-white/10 bg-black/80 transition-all duration-200 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/25">
              <button
                type="button"
                onClick={decrementGuests}
                disabled={guestCount <= pkg.minGuestCount}
                aria-label="Decrease guests by 10"
                className="flex h-full w-11 shrink-0 items-center justify-center text-red-500 transition-colors hover:bg-red-600/15 disabled:opacity-35 disabled:hover:bg-transparent"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="booking-guest-count"
                type="number"
                inputMode="numeric"
                min={pkg.minGuestCount}
                max={10000}
                value={guestCount}
                onChange={(event) => handleGuestInput(event.target.value)}
                onBlur={() => {
                  if (guestCount < pkg.minGuestCount) {
                    setGuestCount(pkg.minGuestCount);
                  }
                }}
                aria-label="Number of guests"
                className="h-full w-full min-w-0 bg-transparent text-center text-sm font-semibold text-white outline-none tabular-nums"
              />
              <button
                type="button"
                onClick={incrementGuests}
                aria-label="Increase guests by 10"
                className="flex h-full w-11 shrink-0 items-center justify-center text-red-500 transition-colors hover:bg-red-600/15"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {dateError && (
            <p role="alert" className="text-xs font-medium text-red-400">
              {dateError}
            </p>
          )}
        </div>

        {/* Cost breakdown */}
        <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-sm">
          <div className="flex items-center justify-between text-neutral-300">
            <span>
              {formatCurrency(pkg.pricePerPerson, pkg.currency)} × {guestCount} guests
            </span>
            <span className="font-medium text-white tabular-nums">
              {formatCurrency(estimatedTotal, pkg.currency)}
            </span>
          </div>
          <div className="flex items-center justify-between text-neutral-400">
            <span>Service, setup &amp; cleanup</span>
            <span className="font-semibold text-emerald-400">Included</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <span className="font-heading text-base font-semibold text-white">
              Estimated total
            </span>
            <span className="font-heading text-xl font-bold text-red-500 tabular-nums">
              {formatCurrency(estimatedTotal, pkg.currency)}
            </span>
          </div>
        </div>

        {/* Primary CTA — opens the booking modal (handleOpenBooking validates
            availability and resets prior form errors before opening) */}
        <button
          type="button"
          onClick={handleOpenBooking}
          disabled={unavailable}
          className="mt-5 h-11 w-full rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(220,38,38,0.85)] transition-all duration-200 hover:scale-[1.01] hover:from-red-500 hover:to-red-600 hover:shadow-[0_16px_32px_-10px_rgba(220,38,38,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 motion-reduce:transform-none"
        >
          {unavailable ? "Currently Unavailable" : "Book This Package"}
        </button>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-neutral-400">
          No payment now. This sends a booking request to the caterer.
        </p>

        {/* Save & Share */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleSave}
            disabled={saveBusy}
            aria-pressed={saved}
            className={cn(
              "inline-flex h-10 items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-60",
              saved
                ? "border-red-500/70 bg-red-600/20 text-red-300 shadow-[0_0_20px_-10px_rgba(220,38,38,0.75)]"
                : "border-white/10 bg-white/[0.03] text-neutral-200 hover:border-red-500/50 hover:bg-white/[0.06] hover:text-white",
            )}
          >
            {saveBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Heart
                className={cn("h-3.5 w-3.5", saved && "fill-red-500 text-red-500")}
                aria-hidden="true"
              />
            )}
            {saved ? "Saved" : "Save"}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] text-xs font-semibold text-neutral-200 transition-all duration-200 hover:border-red-500/50 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Copied!
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                Share
              </>
            )}
          </button>
        </div>

        {/* Inline feedback */}
        {feedback && (
          <div
            role="status"
            className={cn(
              "mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs",
              feedback.type === "success" &&
                "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
              feedback.type === "error" &&
                "border-red-500/35 bg-red-950/35 text-red-200",
              feedback.type === "info" &&
                "border-white/15 bg-white/[0.05] text-neutral-200",
            )}
          >
            <span>{feedback.text}</span>
            {feedback.showLogin && (
              <Link
                href={loginHref}
                className="font-semibold text-red-400 underline underline-offset-2 hover:text-red-300"
              >
                Sign in
              </Link>
            )}
          </div>
        )}
      </aside>

      {/* Booking request modal (no payment processing) */}
      {bookingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => !submittingBooking && setBookingModalOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-red-500/35 bg-neutral-950 p-6 shadow-[0_30px_70px_-20px_rgba(220,38,38,0.45)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3
                  id="booking-modal-title"
                  className="font-heading text-xl font-semibold text-white"
                >
                  {createdBooking ? "Booking Request Sent" : "Confirm Booking Request"}
                </h3>
                <p className="mt-1 text-xs text-neutral-400">{pkg.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                disabled={submittingBooking}
                aria-label="Close booking dialog"
                className="flex size-8 items-center justify-center rounded-lg border border-white/10 text-neutral-400 transition-colors hover:border-red-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {createdBooking ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <CheckCircle2
                    className="h-6 w-6 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Request received — Ref{" "}
                      <span className="font-mono text-emerald-300">
                        {createdBooking.bookingRef}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-300">
                      Status: <strong className="text-white">Pending</strong> · No
                      payment has been charged.
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/50 p-4 text-xs">
                  <div>
                    <dt className="text-neutral-400">Event Date</dt>
                    <dd className="mt-1 font-semibold text-white">
                      {createdBooking.eventDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-400">Guests</dt>
                    <dd className="mt-1 font-semibold text-white">
                      {createdBooking.guestCount} guests
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-400">Estimated Total</dt>
                    <dd className="mt-1 font-semibold text-red-400">
                      {formatCurrency(
                        createdBooking.totalAmount,
                        createdBooking.currency,
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-400">Payment</dt>
                    <dd className="mt-1 font-semibold text-neutral-200">
                      Not required yet
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setBookingModalOpen(false)}
                  className="h-10 w-full rounded-xl bg-red-600 text-sm font-semibold text-white transition-colors hover:bg-red-700"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitBooking} className="mt-5 space-y-4">
                <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-black/60 p-3 text-center text-xs">
                  <div>
                    <p className="text-neutral-500">Date</p>
                    <p className="mt-0.5 font-semibold text-white">{eventDate}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">Guests</p>
                    <p className="mt-0.5 font-semibold text-white">{guestCount}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">Total</p>
                    <p className="mt-0.5 font-semibold text-red-400">
                      {formatCurrency(estimatedTotal, pkg.currency)}
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-location"
                    className="mb-1.5 block text-xs font-medium text-neutral-300"
                  >
                    Event location
                  </label>
                  <input
                    id="booking-location"
                    type="text"
                    value={eventLocation}
                    onChange={(event) => setEventLocation(event.target.value)}
                    placeholder="e.g. Gulshan Club, Dhaka"
                    maxLength={200}
                    className="h-10 w-full rounded-xl border border-white/10 bg-black/80 px-3.5 text-sm text-white placeholder:text-neutral-600 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-event-type"
                    className="mb-1.5 block text-xs font-medium text-neutral-300"
                  >
                    Event type
                  </label>
                  <input
                    id="booking-event-type"
                    type="text"
                    value={eventType}
                    onChange={(event) => setEventType(event.target.value)}
                    maxLength={100}
                    className="h-10 w-full rounded-xl border border-white/10 bg-black/80 px-3.5 text-sm text-white outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="mb-1.5 block text-xs font-medium text-neutral-300"
                  >
                    Special instructions (optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    value={specialInstructions}
                    onChange={(event) => setSpecialInstructions(event.target.value)}
                    placeholder="Dietary preferences, spice levels, venue access notes…"
                    maxLength={1000}
                    className="w-full rounded-xl border border-white/10 bg-black/80 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
                  />
                </div>

                {bookingError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-500/35 bg-red-950/35 px-3 py-2 text-xs text-red-200"
                  >
                    {bookingError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setBookingModalOpen(false)}
                    disabled={submittingBooking}
                    className="h-10 rounded-xl border border-white/10 px-4 text-sm font-medium text-neutral-300 transition-colors hover:border-white/25 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingBooking}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                  >
                    {submittingBooking && (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    )}
                    Submit Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
