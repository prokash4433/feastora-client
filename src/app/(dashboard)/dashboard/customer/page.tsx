"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { myBookings, type BookingCreatedRecord } from "@/services/booking.service";

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-US")}`;
}

export default function CustomerDashboardPage() {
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
        setError(
          err instanceof Error ? err.message : "Could not load your dashboard data.",
        );
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  const stats = useMemo(() => {
    const total = bookings.length;
    const pending = bookings.filter((b) => b.bookingStatus === "Pending").length;
    const confirmed = bookings.filter(
      (b) => (b.bookingStatus as string) === "Confirmed",
    ).length;
    const completed = bookings.filter(
      (b) => (b.bookingStatus as string) === "Completed",
    ).length;
    const totalPaid = bookings
      .filter((b) => (b.paymentStatus as string) === "Paid")
      .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

    return { total, pending, confirmed, completed, totalPaid };
  }, [bookings]);

  const recentBookings = useMemo(() => bookings.slice(0, 5), [bookings]);

  const statusBars = useMemo(() => {
    const max = Math.max(stats.pending, stats.confirmed, stats.completed, 1);
    return [
      { label: "Pending", count: stats.pending, pct: (stats.pending / max) * 100, color: "bg-amber-500" },
      { label: "Confirmed", count: stats.confirmed, pct: (stats.confirmed / max) * 100, color: "bg-sky-500" },
      { label: "Completed", count: stats.completed, pct: (stats.completed / max) * 100, color: "bg-emerald-500" },
    ];
  }, [stats]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-28 rounded-2xl border border-white/10 bg-neutral-950" />
          ))}
        </div>
        <div className="h-72 rounded-2xl border border-white/10 bg-neutral-950" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-red-500/30 bg-red-950/20 p-8 text-center">
        <p className="text-base font-semibold text-white">Could not load dashboard</p>
        <p className="mt-2 text-sm text-neutral-400">{error}</p>
        <button
          type="button"
          onClick={() => setAttempt((a) => a + 1)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </button>
      </div>
    );
  }

  const statCards = [
    { label: "Total Bookings", value: stats.total, icon: CalendarCheck, accent: "text-white" },
    { label: "Pending Requests", value: stats.pending, icon: Clock, accent: "text-amber-400" },
    { label: "Confirmed Bookings", value: stats.confirmed, icon: Sparkles, accent: "text-sky-400" },
    { label: "Completed Events", value: stats.completed, icon: CheckCircle2, accent: "text-emerald-400" },
    { label: "Total Amount Paid", value: formatBdt(stats.totalPaid), icon: CreditCard, accent: "text-red-400" },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/10 bg-gradient-to-br from-neutral-950 via-neutral-950 to-red-950/15 p-5 transition-all duration-200 hover:border-red-500/40"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-neutral-400">{card.label}</p>
                <Icon className="h-4 w-4 text-red-500" aria-hidden="true" />
              </div>
              <p className={cn("mt-3 font-heading text-2xl font-bold tabular-nums", card.accent)}>
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Interactive Chart + Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-semibold text-white">
                Booking Status Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-neutral-400">
                Live distribution across your catering requests
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {statusBars.map((bar) => (
              <div key={bar.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-neutral-300">{bar.label}</span>
                  <span className="font-semibold text-white tabular-nums">{bar.count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/5">
                  <div
                    className={cn("h-full rounded-full transition-all duration-500", bar.color)}
                    style={{ width: `${bar.count === 0 ? 0 : Math.max(bar.pct, 8)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-gradient-to-br from-neutral-950 to-red-950/20 p-6 lg:col-span-5">
          <div>
            <h2 className="font-heading text-lg font-semibold text-white">
              Plan Your Next Event
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">
              Explore curated Bengali, Mughlai, and fusion catering packages with live
              pricing per guest.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard/customer/packages"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
            >
              <Package className="h-4 w-4" />
              Explore Packages
            </Link>
            <Link
              href="/dashboard/customer/bookings"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-red-500/40"
            >
              Manage Bookings
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-white">
            Recent Bookings
          </h2>
          <Link
            href="/dashboard/customer/bookings"
            className="text-xs font-semibold text-red-400 hover:text-red-300"
          >
            View all →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-white/10 p-8 text-center">
            <p className="text-sm font-medium text-neutral-300">
              You have not submitted any catering bookings yet.
            </p>
            <Link
              href="/dashboard/customer/packages"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
            >
              Browse Catering Packages
            </Link>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-neutral-500">
                  <th className="pb-3 font-medium">Package</th>
                  <th className="pb-3 font-medium">Event Date</th>
                  <th className="pb-3 font-medium">Guests</th>
                  <th className="pb-3 font-medium">Total</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 font-medium text-white">
                      <div className="flex items-center gap-3">
                        {b.packageSnapshot?.image && (
                          <img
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
                    <td className="py-3.5 text-neutral-300">
                      {new Date(b.eventDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 text-neutral-300 tabular-nums">
                      {b.guestCount}
                    </td>
                    <td className="py-3.5 font-semibold text-white tabular-nums">
                      {formatBdt(b.totalAmount)}
                    </td>
                    <td className="py-3.5">
                      <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-neutral-200">
                        {b.bookingStatus}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <Link
                        href={`/dashboard/customer/bookings/${b.id}`}
                        className="text-xs font-semibold text-red-400 hover:text-red-300"
                      >
                        Details →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
