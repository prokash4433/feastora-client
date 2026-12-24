"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, Check, RefreshCw, X } from "lucide-react";
import {
  decideBooking,
  managerBookings,
  type BookingCreatedRecord,
} from "@/services/booking.service";

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<BookingCreatedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    managerBookings(controller.signal)
      .then((data) => {
        setBookings(data);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load booking requests.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  const handleDecision = async (id: string, decision: "Confirmed" | "Rejected") => {
    setBusyId(id);
    setActionError(null);
    try {
      const updated = await decideBooking(id, decision);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
    } catch (err) {
      // Without this the row would silently keep its old status and the
      // manager would assume the decision was saved.
      setActionError(
        err instanceof Error
          ? `Could not ${decision === "Confirmed" ? "accept" : "reject"} the request: ${err.message}`
          : "Could not save the decision. Please try again.",
      );
    } finally {
      setBusyId(null);
    }
  };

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
        <p className="text-base font-semibold text-white">Could not load requests</p>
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
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-white">
          Manage Booking Requests
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          Review customer requests, inspect selected packages, and accept or reject based on availability.
        </p>
      </div>

      {actionError && (
        <p className="rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-2.5 text-xs text-red-200">
          {actionError}
        </p>
      )}

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-neutral-950 p-12 text-center">
          <CalendarCheck className="mx-auto h-9 w-9 text-red-500/70" />
          <p className="mt-3 text-sm font-medium text-neutral-300">
            No booking requests found.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-neutral-500">
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Package</th>
                <th className="pb-3 font-medium">Event Date</th>
                <th className="pb-3 font-medium">Guests</th>
                <th className="pb-3 font-medium">Total</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-white/[0.02]">
                  <td className="py-4">
                    <p className="font-medium text-white">{b.customerName}</p>
                    <p className="text-xs text-neutral-400">{b.customerEmail}</p>
                  </td>
                  <td className="py-4 font-medium text-white">
                    {b.packageSnapshot?.name}
                  </td>
                  <td className="py-4 text-neutral-300">
                    {b.eventDate.slice(0, 10)}
                  </td>
                  <td className="py-4 text-neutral-300 tabular-nums">{b.guestCount}</td>
                  <td className="py-4 font-semibold text-white tabular-nums">
                    ৳{b.totalAmount.toLocaleString("en-US")}
                  </td>
                  <td className="py-4">
                    <span className="rounded-full border border-red-500/30 bg-red-600/15 px-2.5 py-0.5 text-xs font-medium text-red-300">
                      {b.bookingStatus}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    {b.bookingStatus === "Pending" ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => handleDecision(b.id, "Confirmed")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => handleDecision(b.id, "Rejected")}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-600/15 px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-600/25 disabled:opacity-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-neutral-500">—</span>
                    )}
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
