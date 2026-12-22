"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CreditCard, RefreshCw } from "lucide-react";
import { myBookings, type BookingCreatedRecord } from "@/services/booking.service";

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-US")}`;
}

export default function CustomerPaymentsPage() {
  const [bookings, setBookings] = useState<BookingCreatedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    myBookings(controller.signal)
      .then((data) => {
        setBookings(data);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load payment history.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-4">
        <div className="h-12 w-64 rounded-xl bg-neutral-900" />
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
          onClick={() => setAttempt((a) => a + 1)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-white">
          Payment History
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          Payments are completed via Stripe only after your catering event is marked
          Completed.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-neutral-950 p-10 text-center">
          <CreditCard className="mx-auto h-8 w-8 text-neutral-500" />
          <p className="mt-3 text-sm font-medium text-neutral-300">
            No payment records found.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-neutral-500">
                <th className="pb-3 font-medium">Booking Ref</th>
                <th className="pb-3 font-medium">Package</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Booking Status</th>
                <th className="pb-3 font-medium">Payment Status</th>
                <th className="pb-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-white/[0.02]">
                  <td className="py-4 font-mono text-xs text-neutral-300">
                    {b.bookingRef}
                  </td>
                  <td className="py-4 font-medium text-white">
                    {b.packageSnapshot?.name || "Catering Package"}
                  </td>
                  <td className="py-4 font-semibold text-white tabular-nums">
                    {formatBdt(b.totalAmount)}
                  </td>
                  <td className="py-4 text-neutral-300">{b.bookingStatus}</td>
                  <td className="py-4">
                    <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-neutral-200">
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <Link
                      href={`/dashboard/customer/bookings/${b.id}`}
                      className="text-xs font-semibold text-red-400 hover:text-red-300"
                    >
                      View →
                    </Link>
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
