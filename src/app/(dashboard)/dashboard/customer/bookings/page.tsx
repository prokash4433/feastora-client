"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarCheck, RefreshCw } from "lucide-react";
import { myBookings, type BookingCreatedRecord } from "@/services/booking.service";
import Image from "next/image";

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-US")}`;
}

export default function CustomerBookingsPage() {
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
        setError(err instanceof Error ? err.message : "Could not load your bookings.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-4">
        <div className="h-12 w-64 rounded-xl bg-neutral-900" />
        <div className="h-72 rounded-2xl border border-white/10 bg-neutral-950" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-red-500/30 bg-red-950/20 p-8 text-center">
        <p className="text-base font-semibold text-white">Could not load bookings</p>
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-white">My Bookings</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Track your catering requests, event progress, and payment status.
          </p>
        </div>
        <Link
          href="/dashboard/customer/packages"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
        >
          <CalendarCheck className="h-4 w-4" />
          New Booking
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-neutral-950 p-10 text-center">
          <p className="text-sm font-medium text-neutral-300">
            You have no bookings yet.
          </p>
          <Link
            href="/dashboard/customer/packages"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
          >
            Explore Catering Packages
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-neutral-500">
                <th className="pb-3 font-medium">Package</th>
                <th className="pb-3 font-medium">Event Date</th>
                <th className="pb-3 font-medium">Guests</th>
                <th className="pb-3 font-medium">Total Amount</th>
                <th className="pb-3 font-medium">Payment</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-white/[0.02]">
                  <td className="py-4 font-medium text-white">
                    <div className="flex items-center gap-3">
                      {b.packageSnapshot?.image && (
                        <Image
                          src={b.packageSnapshot.image}
                          alt={b.packageSnapshot.name}
                          width={40}
                          height={40}
                          className="size-10 shrink-0 rounded-lg border border-white/10 object-cover"
                        />
                      )}
                      <span>{b.packageSnapshot?.name || "Catering Package"}</span>
                    </div>
                  </td>
                  <td className="py-4 text-neutral-300">
                    {new Date(b.eventDate).toLocaleDateString()}
                  </td>
                  <td className="py-4 text-neutral-300 tabular-nums">{b.guestCount}</td>
                  <td className="py-4 font-semibold text-white tabular-nums">
                    {formatBdt(b.totalAmount)}
                  </td>
                  <td className="py-4">
                    <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-neutral-200">
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td className="py-4">
                    <span className="rounded-full border border-red-500/30 bg-red-600/15 px-2.5 py-0.5 text-xs font-medium text-red-300">
                      {b.bookingStatus}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <Link
                      href={`/dashboard/customer/bookings/${b.id}`}
                      className="text-xs font-semibold text-red-400 hover:text-red-300"
                    >
                      View Details →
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
