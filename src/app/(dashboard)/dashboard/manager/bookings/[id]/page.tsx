"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Lock,
  RefreshCw,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { BookingBadge } from "@/components/dashboard/BookingBadge";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";
import {
  decideBooking,
  getBookingById,
  updateEventStatus,
  type BookingCreatedRecord,
} from "@/services/booking.service";
import { getPackageMenuItems } from "@/services/package.service";
import type { PackageMenuItem } from "@/types/package";
import { formatAmount, formatDate, formatDateTime } from "@/utils/format";

/**
 * `/dashboard/manager/bookings/[id]` — complete booking details for any
 * manager (FR-064). The queue is shared, so a request can be inspected and
 * progressed from every manager dashboard, not only the one whose package
 * was booked.
 *
 * Shows everything the assignment asks for — customer, event, location,
 * guest count, selected package, its FIXED price per person and the
 * included menu items — plus the accept/reject and workflow actions.
 *
 * What it deliberately does NOT offer, because the API refuses it too:
 *   - editing the package price or the booking total (FR-065 / FR-082);
 *   - sending a quotation, negotiating, or requesting an advance payment;
 *   - marking the booking Paid (FR-067) — payment status is server-only.
 */

const NEXT_STEP: Record<
  string,
  { label: string; status: "Preparation" | "In Progress" | "Completed" }
> = {
  Confirmed: { label: "Start Preparation", status: "Preparation" },
  Preparation: { label: "Mark In Progress", status: "In Progress" },
  "In Progress": { label: "Mark Completed", status: "Completed" },
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-black/60 p-3.5">
      <p className="text-[11px] uppercase tracking-wider text-neutral-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function ManagerBookingDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const bookingId = params?.id;

  const [booking, setBooking] = useState<BookingCreatedRecord | null>(null);
  const [menuItems, setMenuItems] = useState<PackageMenuItem[]>([]);
  const [menuNote, setMenuNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  /** Mirrors `busy` so a background refresh can never revert a live action. */
  const busyRef = useRef(false);

  /** Re-reads the booking so another manager's decision converges here. */
  const tick = useAutoRefresh();

  useEffect(() => {
    const controller = new AbortController();
    // State is only mutated from the async callbacks below (plus the initial
    // `loading` value), so the effect body itself never triggers a render.
    getBookingById(bookingId, controller.signal)
      .then((record) => {
        // An action is in flight — this snapshot may predate it.
        if (!busyRef.current) {
          setBooking(record);
          setError(null);
        }
        setLoading(false);
        if (record.packageId) {
          getPackageMenuItems(record.packageId, undefined, controller.signal)
            .then((res) => setMenuItems(res.items))
            .catch(() => {
              // Non-blocking: the package may have been removed (FR-063) —
              // the snapshot price below still renders the booking correctly.
              setMenuNote("The full menu is unavailable for this package right now.");
            });
        } else {
          setMenuNote("No package is linked to this booking.");
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load booking details.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [bookingId, attempt, tick]);

  const run = async (
    action: () => Promise<BookingCreatedRecord>,
    successMessage: string,
    failureLabel: string,
  ) => {
    setBusy(true);
    busyRef.current = true;
    setActionError(null);
    setNotice(null);
    try {
      const updated = await action();
      setBooking(updated);
      setNotice(successMessage);
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? `${failureLabel}: ${err.message}` : `${failureLabel}.`,
      );
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl animate-pulse space-y-6">
        <div className="h-6 w-48 rounded bg-neutral-900" />
        <div className="h-32 rounded-2xl border border-white/10 bg-neutral-950" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-96 rounded-2xl border border-white/10 bg-neutral-950 lg:col-span-7" />
          <div className="h-96 rounded-2xl border border-white/10 bg-neutral-950 lg:col-span-5" />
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
        <p className="mt-2 text-xs text-neutral-400">
          You can open any booking as a manager — this one may have been removed, or the link
          may be invalid.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/manager/bookings"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:border-red-500/40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Booking Requests
          </Link>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setLoading(true);
              setAttempt((a) => a + 1);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const status = booking.bookingStatus as string;
  const isPending = status === "Pending";
  const next = NEXT_STEP[status];
  const pricePerPerson = booking.packageSnapshot?.pricePerPerson ?? 0;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <Link
        href="/dashboard/manager/bookings"
        className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Booking Requests
      </Link>

      {/* Hero */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-500/25 bg-gradient-to-r from-neutral-950 via-neutral-950 to-red-900/75 p-6 shadow-[0_20px_50px_-24px_rgba(220,38,38,0.45)]">
        <div className="flex items-center gap-4">
          {booking.packageSnapshot?.image ? (
            <img
              src={booking.packageSnapshot.image}
              alt={booking.packageSnapshot.name}
              width={64}
              height={64}
              className="size-16 shrink-0 rounded-xl border border-white/15 object-cover"
            />
          ) : (
            <span className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-red-600/15 text-red-400">
              <UtensilsCrossed className="h-6 w-6" />
            </span>
          )}
          <div>
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              {booking.packageSnapshot?.name || "Catering Package"}
            </h2>
            <p className="mt-1 text-xs text-neutral-300">
              Booking {booking.bookingRef} · submitted {formatDateTime(booking.createdAt)}
            </p>
          </div>
        </div>
        <BookingBadge status={status} />
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      )}
      {actionError && (
        <div className="rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left — request + package */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6">
            <h3 className="font-heading text-lg font-semibold text-white">Customer request</h3>
            <div className="mt-4 rounded-xl border border-white/[0.06] bg-black/50 px-4 py-3">
              <p className="text-sm font-semibold text-white">{booking.customerName}</p>
              <p className="text-xs text-neutral-500">{booking.customerEmail}</p>
              {booking.customerPhone && (
                <p className="text-xs text-neutral-500">{booking.customerPhone}</p>
              )}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Event type" value={booking.eventType || "Not specified"} />
              <Field label="Event date" value={formatDate(booking.eventDate)} />
              <Field label="Guest count" value={String(booking.guestCount)} />
              <Field label="Location" value={booking.eventLocation || "To be confirmed"} />
            </div>
            <div className="mt-3 rounded-xl border border-white/[0.06] bg-black/60 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                Special instructions
              </p>
              <p className="mt-1 text-sm text-neutral-200">
                {booking.specialInstructions || "None provided"}
              </p>
            </div>
            {status === "Rejected" && booking.rejectionReason && (
              <div className="mt-3 rounded-xl border border-red-500/30 bg-red-950/30 p-3.5 text-sm text-red-200">
                <strong>Rejection reason:</strong> {booking.rejectionReason}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6">
            <h3 className="font-heading text-lg font-semibold text-white">Selected package</h3>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-black/50 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-white">
                  {booking.packageSnapshot?.name}
                </p>
                <p className="text-xs text-neutral-500">
                  {booking.packageSnapshot?.categoryName || "Catering package"}
                </p>
              </div>
              <p className="font-heading text-lg font-bold text-red-500 tabular-nums">
                {formatAmount(pricePerPerson, booking.packageSnapshot?.currency || booking.currency)}
                <span className="text-xs font-medium text-neutral-400"> / person</span>
              </p>
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="text-xs font-semibold text-neutral-300">Included menu items</p>
              {menuItems.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {menuItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-white/[0.06] bg-black/40 px-3 py-2"
                    >
                      <span className="text-sm text-neutral-200">{item.name}</span>
                      <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-neutral-500">
                        {item.course}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-neutral-500">
                  {menuNote ?? "No menu items are published for this package yet."}
                </p>
              )}
              {menuItems.length > 0 && menuNote && (
                <p className="mt-2 text-xs text-neutral-500">{menuNote}</p>
              )}
            </div>
          </div>
        </div>

        {/* Right — amount + actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-t-2 border-t-red-600 border-white/10 bg-neutral-950 p-6">
            <h3 className="font-heading text-lg font-semibold text-white">Booking amount</h3>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Fixed price per person</span>
                <span className="font-semibold text-white tabular-nums">
                  {formatAmount(pricePerPerson, booking.packageSnapshot?.currency || booking.currency)}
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
                  {formatAmount(booking.totalAmount, booking.currency)}
                </p>
              </div>
            </div>
            <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-neutral-500">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-600" />
              The total is computed by the server from your package price and the guest count.
              It cannot be edited, quoted or negotiated from this page.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6">
            <h3 className="font-heading text-lg font-semibold text-white">Actions</h3>

            {isPending ? (
              <div className="mt-4 space-y-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () => decideBooking(booking.id, "Confirmed"),
                      "Booking accepted — it is now Confirmed. Payment stays locked until you mark the event Completed.",
                      "Could not accept the request",
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  Accept Request
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () => decideBooking(booking.id, "Rejected"),
                      "Booking request rejected.",
                      "Could not reject the request",
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-600/15 px-4 py-3 text-xs font-semibold text-red-300 transition hover:bg-red-600/25 disabled:opacity-60"
                >
                  <X className="h-4 w-4" />
                  Reject Request
                </button>
              </div>
            ) : next ? (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-neutral-400">
                  Advance the event through the confirmed workflow: Preparation → In Progress →
                  Completed. Marking it Completed unlocks the customer&apos;s payment.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () => updateEventStatus(booking.id, next.status),
                      `Booking moved to ${next.status}.`,
                      "Could not update the event status",
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-xs font-semibold text-white transition hover:bg-red-500 disabled:opacity-60"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                  {next.label}
                </button>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-white/[0.06] bg-black/50 p-4 text-xs text-neutral-400">
                {status === "Completed"
                  ? "This event is complete. The customer can now settle the invoice from their dashboard."
                  : status === "Rejected" || status === "Cancelled"
                    ? "This booking is closed — no further actions are available."
                    : "No workflow actions are available for this booking."}
              </div>
            )}

            <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-950/20 p-3 text-[11px] leading-relaxed text-amber-200/90">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              Payment status is never set from this portal. It changes only after the backend
              verifies the customer&apos;s Stripe payment.
            </div>

            <button
              type="button"
              onClick={() => router.push("/dashboard/manager/bookings")}
              className="mt-4 w-full rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-neutral-300 transition hover:border-red-500/40 hover:text-white"
            >
              Back to Booking Requests
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * `useParams()` is runtime-only, so Next.js refuses to prerender a client
 * component that reads it unless it sits under a `<Suspense>` boundary —
 * same shape as the customer detail page. The boundary's fallback keeps the
 * layout stable while the route params stream in.
 */
export default function ManagerBookingDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl animate-pulse space-y-6">
          <div className="h-6 w-48 rounded bg-neutral-900" />
          <div className="h-32 rounded-2xl border border-white/10 bg-neutral-950" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-96 rounded-2xl border border-white/10 bg-neutral-950 lg:col-span-7" />
            <div className="h-96 rounded-2xl border border-white/10 bg-neutral-950 lg:col-span-5" />
          </div>
        </div>
      }
    >
      <ManagerBookingDetailsContent />
    </Suspense>
  );
}
