"use client";

import { useEffect, useState } from "react";
import { CreditCard, RefreshCw } from "lucide-react";
import { managerBookings, type BookingCreatedRecord } from "@/services/booking.service";

export default function ManagerPaymentsPage() {
  const [bookings, setBookings] = useState<BookingCreatedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    // No `.catch(() => [])` here on purpose: a failed request must surface
    // in the error state below instead of silently rendering ৳0 revenue and
    // an empty "no transactions" list as if that were real data.
    managerBookings(controller.signal)
      .then((data) => {
        setBookings(data);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Could not load payment records.",
        );
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
        <div className="h-8 w-72 rounded bg-neutral-900" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-24 rounded-2xl border border-white/10 bg-neutral-950" />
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

  const paid = bookings.filter((b) => (b.paymentStatus as string) === "Paid");
  const pending = bookings.filter(
    (b) =>
      (b.bookingStatus as string) === "Completed" &&
      (b.paymentStatus as string) !== "Paid",
  );
  const totalReceived = paid.reduce((s, b) => s + (b.totalAmount || 0), 0);
  const totalPending = pending.reduce((s, b) => s + (b.totalAmount || 0), 0);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-white">
          Payment &amp; Revenue Overview
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          Track received revenue, pending payments, and completed bookings awaiting customer payment.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <p className="text-xs text-neutral-400">Total Received Revenue</p>
          <p className="mt-2 font-heading text-2xl font-bold text-emerald-400 tabular-nums">
            ৳{totalReceived.toLocaleString("en-US")}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <p className="text-xs text-neutral-400">Pending Payments</p>
          <p className="mt-2 font-heading text-2xl font-bold text-amber-400 tabular-nums">
            ৳{totalPending.toLocaleString("en-US")}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <p className="text-xs text-neutral-400">Successful Transactions</p>
          <p className="mt-2 font-heading text-2xl font-bold text-white tabular-nums">
            {paid.length}
          </p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-neutral-950 p-12 text-center">
          <CreditCard className="mx-auto h-9 w-9 text-red-500/70" />
          <p className="mt-3 text-sm font-medium text-neutral-300">
            No payment transactions yet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-neutral-500">
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Package</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Event Status</th>
                <th className="pb-3 font-medium">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-white/[0.02]">
                  <td className="py-4 font-medium text-white">{b.customerName}</td>
                  <td className="py-4 text-neutral-300">{b.packageSnapshot?.name}</td>
                  <td className="py-4 font-semibold text-white tabular-nums">
                    ৳{b.totalAmount.toLocaleString("en-US")}
                  </td>
                  <td className="py-4 text-neutral-300">{b.bookingStatus}</td>
                  <td className="py-4">
                    <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-neutral-200">
                      {b.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
