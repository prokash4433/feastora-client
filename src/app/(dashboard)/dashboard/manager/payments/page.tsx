"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  RefreshCw,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  managerPayments,
  type AwaitingPaymentBooking,
  type ManagerPaymentsResult,
  type PaymentSummary,
} from "@/services/payment.service";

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

/**
 * Manager payment monitoring (FR-068).
 *
 * Read-only by design: every figure comes from `/payments/manager`, which is
 * scoped to THIS manager's bookings, and there is deliberately no control
 * that could mark anything Paid — only the signed Stripe webhook does that
 * (FR-067: managers have no `payment:*` permission).
 */
export default function ManagerPaymentsPage() {
  const [data, setData] = useState<ManagerPaymentsResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const load = useCallback((signal: AbortSignal) => {
    // `loading` starts true and is only re-set from event handlers.
    managerPayments({ limit: 10 }, signal)
      .then((result) => {
        setData(result);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load payment records.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [attempt, load]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
        <div className="h-8 w-72 rounded bg-neutral-900" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl border border-white/10 bg-neutral-950"
            />
          ))}
        </div>
        <div className="h-72 rounded-2xl border border-white/10 bg-neutral-950" />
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

  const summary = data?.summary;
  const recent: PaymentSummary[] = data?.recentTransactions ?? [];
  const awaiting: AwaitingPaymentBooking[] = data?.pendingPayments ?? [];
  const currency = recent[0]?.currency ?? awaiting[0]?.currency ?? "BDT";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-white">
          Payment &amp; Revenue Overview
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          Received revenue, successful transactions and completed events awaiting customer
          payment. Statuses are updated only by Stripe&apos;s verified webhook — this view
          is read-only.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <DollarSign className="h-4 w-4 text-emerald-400" />
            Total revenue received
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-emerald-400 tabular-nums">
            {formatAmount(summary?.totalRevenue ?? 0, currency)}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">
            {summary?.paidCount ?? 0} successful payment(s)
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <Clock className="h-4 w-4 text-amber-400" />
            Awaiting payment
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-amber-400 tabular-nums">
            {summary?.awaitingPaymentCount ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">
            {formatAmount(summary?.awaitingPaymentAmount ?? 0, currency)} outstanding ·
            completed events only
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <CheckCircle2 className="h-4 w-4 text-white" />
            Total completed bookings
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-white tabular-nums">
            {summary?.completedCount ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">Events delivered to date</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <CreditCard className="h-4 w-4 text-red-400" />
            Successful payments
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-white tabular-nums">
            {summary?.paidCount ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">
            of {(summary?.paidCount ?? 0) + (summary?.pendingCount ?? 0)} tracked
            invoice(s)
          </p>
        </div>
      </div>

      {/* Completed bookings awaiting customer payment */}
      <section className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-heading text-base font-semibold text-white">
            Completed bookings awaiting payment
          </h3>
          <span className="text-xs text-neutral-500">{awaiting.length} invoice(s)</span>
        </div>

        {awaiting.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/10 p-8 text-center">
            <Users className="mx-auto h-7 w-7 text-neutral-600" />
            <p className="mt-3 text-sm text-neutral-400">
              Every completed event has been paid. Nothing is outstanding.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-neutral-500">
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Package</th>
                  <th className="pb-3 font-medium">Event date</th>
                  <th className="pb-3 font-medium">Guests</th>
                  <th className="pb-3 font-medium">Amount due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {awaiting.map((row) => (
                  <tr key={row.bookingId} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-medium text-white">
                      {row.customerName || "Customer"}
                      <span className="mt-0.5 block text-[11px] text-neutral-500">
                        {row.bookingRef}
                      </span>
                    </td>
                    <td className="py-3 text-neutral-300">{row.packageTitle}</td>
                    <td className="py-3 text-neutral-400">{formatDate(row.eventDate)}</td>
                    <td className="py-3 tabular-nums text-neutral-300">
                      {row.guestCount}
                    </td>
                    <td className="py-3 font-semibold text-amber-400 tabular-nums">
                      {formatAmount(row.amount, row.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent transactions */}
      <section className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
        <h3 className="font-heading text-base font-semibold text-white">
          Recent payment transactions
        </h3>

        {recent.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/10 p-8 text-center">
            <AlertCircle className="mx-auto h-7 w-7 text-neutral-600" />
            <p className="mt-3 text-sm text-neutral-400">
              No transactions yet for your bookings.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-neutral-500">
                  <th className="pb-3 font-medium">Transaction ID</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Package</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {recent.map((t) => (
                  <tr key={t.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-mono text-xs text-neutral-300">
                      {t.transactionId}
                    </td>
                    <td className="py-3 text-white">{t.customerName || "Customer"}</td>
                    <td className="py-3 text-neutral-300">{t.packageTitle}</td>
                    <td className="py-3 font-semibold text-white tabular-nums">
                      {formatAmount(t.amount, t.currency)}
                    </td>
                    <td className="py-3 text-neutral-400">
                      {formatDate(t.paidAt ?? t.createdAt)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="text-[11px] leading-relaxed text-neutral-500">
        Managers cannot change payment statuses. A booking stays Completed even if a
        payment fails, and only a Stripe-verified webhook can mark an invoice Paid.
      </p>
    </div>
  );
}
