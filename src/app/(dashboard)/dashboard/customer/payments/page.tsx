"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Receipt,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { myBookings, type BookingCreatedRecord } from "@/services/booking.service";
import {
  createCheckoutSession,
  getBookingPayment,
  isPayableBookingStatus,
  myPayments,
  type PaymentSummary,
} from "@/services/payment.service";
import { PaymentReceipt } from "@/components/payment/PaymentReceipt";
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
    : date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "Paid"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
      : status === "Failed"
        ? "border-red-500/30 bg-red-500/10 text-red-300"
        : status === "Refunded"
          ? "border-sky-500/30 bg-sky-500/10 text-sky-300"
          : "border-amber-500/30 bg-amber-500/10 text-amber-300";
  return (
    <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium", tone)}>
      {status}
    </span>
  );
}

type Banner =
  | { kind: "verified"; text: string }
  | { kind: "unconfirmed"; text: string }
  | { kind: "cancelled"; text: string }
  | { kind: "error"; text: string };

/**
 * After returning from Stripe we do NOT trust the redirect: the `session_id`
 * is handed to the API, which checks that session belongs to this booking
 * and reports the status recorded by the signed webhook. The banner shows
 * only what the server says.
 */
function useCheckoutReturnVerification() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paymentParam = searchParams.get("payment");
  const sessionId = searchParams.get("session_id") ?? undefined;
  const bookingId = searchParams.get("booking_id");

  // Derived from the redirect URL once, at mount: no synchronous setState
  // inside an effect (react-hooks/set-state-in-effect).
  const [banner, setBanner] = useState<Banner | null>(() =>
    paymentParam === "cancelled"
      ? {
          kind: "cancelled",
          text: "Checkout was cancelled — no charge was made. You can retry whenever you are ready.",
        }
      : null,
  );
  const [verifying, setVerifying] = useState(
    () => paymentParam === "success" && Boolean(bookingId),
  );

  useEffect(() => {
    if (paymentParam !== "success" || !bookingId) return;
    let cancelled = false;

    // Ask the API about the session Stripe echoed back: the response comes
    // from MongoDB, which only the signed webhook can change.
    getBookingPayment(bookingId, sessionId)
      .then((state) => {
        if (cancelled) return;
        if (state.payment?.status === "Paid") {
          setBanner({
            kind: "verified",
            text: `Payment confirmed by our server — transaction ${state.payment.transactionId} is Paid.`,
          });
        } else if (state.payment) {
          setBanner({
            kind: "unconfirmed",
            text: "Your payment is being confirmed with Stripe. This page will update automatically — no action is needed.",
          });
        } else {
          setBanner({
            kind: "error",
            text: "We could not find that payment yet. If your card was charged, it will be confirmed automatically — do not pay twice.",
          });
        }
      })
      .catch(() => {
        if (cancelled) return;
        setBanner({
          kind: "unconfirmed",
          text: "We could not verify the payment status right now. Please retry in a moment.",
        });
      })
      .finally(() => {
        if (!cancelled) setVerifying(false);
      });

    return () => {
      cancelled = true;
    };
    // One-shot verification per redirect; params are cleared afterwards.
  }, [paymentParam, bookingId, sessionId]);

  // Drop the redirect params so a refresh does not replay the banner.
  useEffect(() => {
    if (!paymentParam) return;
    const timer = window.setTimeout(() => {
      router.replace(pathname);
    }, 8_000);
    return () => window.clearTimeout(timer);
  }, [paymentParam, pathname, router]);

  return { banner, verifying };
}

function CustomerPaymentsContent() {
  const { banner, verifying } = useCheckoutReturnVerification();

  const [bookings, setBookings] = useState<BookingCreatedRecord[]>([]);
  const [history, setHistory] = useState<PaymentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PaymentSummary | null>(null);

  const load = useCallback((signal: AbortSignal) => {
    return Promise.all([myBookings(signal), myPayments({ limit: 20 }, signal)]);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    // `loading` starts true; it is only set again from event handlers (the
    // Retry button) so no setState runs synchronously inside this effect.
    load(controller.signal)
      .then(([bookingList, paymentPage]) => {
        setBookings(bookingList);
        setHistory(paymentPage.items);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load payment records.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt, load]);

  // Invoice due: Pay After Service Completion — the manager marked the
  // booking Completed and no verified payment has settled it yet.
  const awaitingPayment = bookings.filter(
    (b) =>
      isPayableBookingStatus(b.bookingStatus as string) &&
      (b.paymentStatus as string) !== "Paid",
  );
  const paidCount = history.filter((t) => t.status === "Paid").length;

  const handlePay = async (bookingId: string) => {
    setPayError(null);
    setPayingId(bookingId);
    try {
      // The server recomputes the amount from MongoDB and returns a
      // Stripe-hosted URL — we never build or modify the charge ourselves.
      const session = await createCheckoutSession(bookingId);
      window.location.assign(session.url);
    } catch (err) {
      setPayError(
        err instanceof Error
          ? err.message
          : "Could not start checkout. Please try again.",
      );
      setPayingId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
        <div className="h-12 w-64 rounded-xl bg-neutral-900" />
        <div className="h-40 rounded-2xl border border-white/10 bg-neutral-950" />
        <div className="h-64 rounded-2xl border border-white/10 bg-neutral-950" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-red-500/30 bg-red-950/20 p-8 text-center">
        <p className="text-base font-semibold text-white">Could not load payments</p>
        <p className="mt-2 text-sm text-neutral-400">{error}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setAttempt((a) => a + 1);
          }}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
    <div className="mx-auto w-full max-w-7xl space-y-6 print:hidden">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-white">Payments</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Pay the full invoice in one secure Stripe checkout once your Catering
          Manager marks the event Completed. Payment status is confirmed by our
          server — never by the redirect alone.
        </p>
      </div>

      {/* Redirect outcome — server-verified, see useCheckoutReturnVerification */}
      {verifying && (
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-neutral-300">
          <Loader2 className="h-4 w-4 animate-spin text-red-400" />
          Verifying your payment with the server…
        </div>
      )}
      {banner && (
        <div
          role="status"
          className={cn(
            "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
            banner.kind === "verified" &&
              "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
            banner.kind === "unconfirmed" &&
              "border-amber-500/30 bg-amber-950/30 text-amber-200",
            banner.kind === "cancelled" &&
              "border-white/15 bg-white/[0.04] text-neutral-300",
            banner.kind === "error" && "border-red-500/30 bg-red-950/30 text-red-200",
          )}
        >
          {banner.kind === "verified" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : banner.kind === "error" ? (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : banner.kind === "cancelled" ? (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {payError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{payError}</span>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <p className="text-xs text-neutral-400">Awaiting payment</p>
          <p className="mt-2 font-heading text-2xl font-bold text-amber-400 tabular-nums">
            {awaitingPayment.length}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">
            Accepted bookings, invoice due
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <p className="text-xs text-neutral-400">Successful payments</p>
          <p className="mt-2 font-heading text-2xl font-bold text-emerald-400 tabular-nums">
            {paidCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <p className="text-xs text-neutral-400">Total paid</p>
          <p className="mt-2 font-heading text-2xl font-bold text-white tabular-nums">
            {formatAmount(
              history
                .filter((t) => t.status === "Paid")
                .reduce((sum, t) => sum + (t.amount || 0), 0),
              history.find((t) => t.status === "Paid")?.currency ?? "BDT",
            )}
          </p>
        </div>
      </div>

      {/* Awaiting payment */}
      <section className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-heading text-base font-semibold text-white">
            Bookings awaiting payment
          </h3>
          <span className="text-xs text-neutral-500">{awaitingPayment.length} due</span>
        </div>

        {awaitingPayment.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/10 p-8 text-center">
            <Clock className="mx-auto h-7 w-7 text-neutral-600" />
            <p className="mt-3 text-sm text-neutral-400">
              Nothing to pay right now. Invoices appear here once your Catering Manager
              accepts your booking.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {awaitingPayment.map((b) => (
              <div
                key={b.id}
                className="flex flex-col gap-4 rounded-xl border border-white/10 bg-black/40 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold text-white">
                      {b.packageSnapshot?.name || "Catering Package"}
                    </p>
                    <span className="font-mono text-[11px] text-neutral-500">
                      {b.bookingRef}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-400">
                    Event {formatDate(b.eventDate)} · {b.guestCount} guests ·{" "}
                    {formatAmount(b.packageSnapshot?.pricePerPerson ?? 0, b.currency)} per
                    person
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Booking status: {b.bookingStatus} · Payment status: {b.paymentStatus}
                  </p>
                </div>

                <div className="flex items-center gap-4 sm:justify-end">
                  <div className="text-right">
                    <p className="text-[11px] text-neutral-500">Amount due</p>
                    <p className="font-heading text-xl font-bold text-red-500 tabular-nums">
                      {formatAmount(b.totalAmount, b.currency)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePay(b.id)}
                    disabled={payingId !== null}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
                  >
                    {payingId === b.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CreditCard className="h-3.5 w-3.5" />
                    )}
                    Pay Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* History */}
      <section className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
        <h3 className="font-heading text-base font-semibold text-white">
          Payment history
        </h3>

        {history.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/10 p-8 text-center">
            <CreditCard className="mx-auto h-7 w-7 text-neutral-600" />
            <p className="mt-3 text-sm text-neutral-400">
              No transactions yet — the invoice becomes payable once your Catering
              Manager accepts your booking.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-neutral-500">
                  <th className="pb-3 font-medium">Transaction ID</th>
                  <th className="pb-3 font-medium">Package / Booking</th>
                  <th className="pb-3 font-medium">Guests</th>
                  <th className="pb-3 font-medium">Total paid</th>
                  <th className="pb-3 font-medium">Payment date</th>
                  <th className="pb-3 font-medium">Method</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {history.map((t) => (
                  <tr key={t.id} className="hover:bg-white/[0.02]">
                    <td className="py-4 font-mono text-xs text-neutral-300">
                      {t.transactionId}
                    </td>
                    <td className="py-4">
                      <p className="font-medium text-white">{t.packageTitle}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
                        {t.bookingId}
                      </p>
                    </td>
                    <td className="py-4 text-neutral-400 tabular-nums">
                      {t.guestCount ? `${t.guestCount}` : "—"}
                    </td>
                    <td className="py-4 font-semibold text-white tabular-nums">
                      {formatAmount(t.amount, t.currency)}
                    </td>
                    <td className="py-4 text-neutral-400">
                      {formatDate(t.paidAt ?? t.createdAt)}
                    </td>
                    <td className="py-4 text-neutral-400">{t.paymentMethod ?? "card"}</td>
                    <td className="py-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-4 text-right">
                      {t.status === "Paid" ? (
                        <button
                          type="button"
                          onClick={() => setReceipt(t)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-red-500/50 hover:bg-red-600/10"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                          Receipt
                        </button>
                      ) : (
                        <span className="text-xs text-neutral-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white"
      >
        View all my bookings
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>

    {receipt && (
      <PaymentReceipt
        payment={receipt}
        onClose={() => setReceipt(null)}
      />
    )}
    </>
  );
}

export default function CustomerPaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
          <div className="h-12 w-64 rounded-xl bg-neutral-900" />
          <div className="h-64 rounded-2xl border border-white/10 bg-neutral-950" />
        </div>
      }
    >
      <CustomerPaymentsContent />
    </Suspense>
  );
}
