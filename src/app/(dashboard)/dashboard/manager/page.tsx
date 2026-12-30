"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
  Plus,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";
import { listManagerPackages, type ManagerPackage } from "@/services/package.service";
import { managerBookings, type BookingCreatedRecord } from "@/services/booking.service";

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-US")}`;
}

export default function ManagerDashboardPage() {
  const { user } = useAuth();
  const [packages, setPackages] = useState<ManagerPackage[]>([]);
  const [bookings, setBookings] = useState<BookingCreatedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const tick = useAutoRefresh();

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      // Own packages only: the stat and every "edit" link below must point at
      // packages this manager actually owns (FR-063).
      listManagerPackages({ limit: 50 }, controller.signal),
      // No `.catch(() => [])` here on purpose: a failed request must surface
      // in the error state below instead of silently rendering zeroed stats.
      managerBookings(controller.signal),
    ])
      .then(([pkgRes, mgrBookings]) => {
        setPackages(pkgRes.items);
        setBookings(mgrBookings);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Could not load manager dashboard.",
        );
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt, tick]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl border border-white/10 bg-neutral-950"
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
        <p className="text-base font-semibold text-white">Could not load dashboard</p>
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

  // Request and event counts cover the whole shared queue — every manager
  // sees every request. Money does not: revenue stays scoped to this
  // manager's own bookings because `revenue:read:own` is a hard RBAC rule and
  // the payments page is server-scoped the same way. Without the scope a
  // manager would see other businesses' earnings here.
  const ownBookings = user?.id ? bookings.filter((b) => b.managerId === user.id) : [];
  const pendingCount = bookings.filter((b) => b.bookingStatus === "Pending").length;
  const confirmedCount = bookings.filter((b) =>
    ["Confirmed", "Preparation", "In Progress"].includes(b.bookingStatus as string),
  ).length;
  const completedCount = bookings.filter(
    (b) => (b.bookingStatus as string) === "Completed",
  ).length;
  const paidBookings = ownBookings.filter((b) => (b.paymentStatus as string) === "Paid");
  const totalRevenue = paidBookings.reduce((s, b) => s + (b.totalAmount || 0), 0);
  const awaitingPayment = ownBookings.filter(
    (b) =>
      (b.bookingStatus as string) === "Completed" &&
      (b.paymentStatus as string) !== "Paid",
  ).length;

  const statCards = [
    {
      label: "Total Catering Packages",
      value: packages.length,
      icon: Package,
      accent: "text-white",
    },
    {
      label: "Total Booking Requests",
      value: pendingCount,
      icon: CalendarCheck,
      accent: "text-amber-400",
    },
    {
      label: "Confirmed Bookings",
      value: confirmedCount,
      icon: Clock,
      accent: "text-sky-400",
    },
    {
      label: "Completed Events",
      value: completedCount,
      icon: CheckCircle2,
      accent: "text-emerald-400",
    },
    {
      label: "Total Revenue",
      value: formatBdt(totalRevenue),
      icon: TrendingUp,
      accent: "text-red-400",
    },
    {
      label: "Awaiting Payment",
      value: awaitingPayment,
      icon: CreditCard,
      accent: "text-amber-300",
    },
  ];

  const popularPackages = packages.slice(0, 4);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-500/25 bg-gradient-to-r from-neutral-950 via-neutral-950 to-red-900/60 p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-red-400">
            Catering Manager Portal
          </p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-white">
            Business &amp; Event Overview
          </h2>
        </div>
        <Link
          href="/dashboard/manager/packages/create"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_-8px_rgba(220,38,38,0.85)] transition-colors hover:bg-red-500"
        >
          <Plus className="h-4 w-4" />
          Create Package
        </Link>
      </div>

      {/* 6 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
              <p
                className={cn(
                  "mt-3 font-heading text-2xl font-bold tabular-nums",
                  card.accent,
                )}
              >
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Payment & Revenue Overview + Requests and Active Events */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 lg:col-span-5">
          <h3 className="font-heading text-lg font-semibold text-white">
            Payment &amp; Revenue Overview
          </h3>
          <p className="mt-1 text-xs text-neutral-400">
            Verified Stripe transactions after event completion
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-white/[0.08] bg-black/60 p-4">
              <p className="text-xs text-neutral-400">Total Revenue Received</p>
              <p className="mt-1.5 font-heading text-xl font-bold text-emerald-400 tabular-nums">
                {formatBdt(totalRevenue)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-black/60 p-4">
              <p className="text-xs text-neutral-400">Successful Transactions</p>
              <p className="mt-1.5 font-heading text-xl font-bold text-white tabular-nums">
                {paidBookings.length}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/manager/payments"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300"
          >
            View payment records <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-semibold text-white">
                Requests and Active Events
              </h3>
              <p className="mt-1 text-xs text-neutral-400">
                Customer booking requests and confirmed catering events
              </p>
            </div>
            <Link
              href="/dashboard/manager/bookings"
              className="text-xs font-semibold text-red-400 hover:text-red-300"
            >
              Manage all →
            </Link>
          </div>
          {bookings.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-white/10 p-8 text-center">
              <p className="text-sm text-neutral-400">
                No pending booking requests or active events right now.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {bookings.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-black/60 p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {b.packageSnapshot?.name} — {b.customerName}
                    </p>
                    <p className="text-xs text-neutral-400">
                      {b.customerEmail} · {b.guestCount} guests ·{" "}
                      {b.eventDate.slice(0, 10)}
                    </p>
                  </div>
                  <span className="rounded-full border border-red-500/30 bg-red-600/15 px-2.5 py-0.5 text-xs font-semibold text-red-300">
                    {b.bookingStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Popular Packages */}
      <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-lg font-semibold text-white">
            Popular Packages
          </h3>
          <Link
            href="/dashboard/manager/packages"
            className="text-xs font-semibold text-red-400 hover:text-red-300"
          >
            Manage packages →
          </Link>
        </div>

        {popularPackages.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-neutral-400">
            No catering packages found. Create your first package to get started.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularPackages.map((pkg) => (
              <Link
                key={pkg.id}
                href={`/dashboard/manager/packages/${pkg.id}/edit`}
                className="group overflow-hidden rounded-xl border border-white/10 bg-black/60 transition-all hover:border-red-500/40"
              >
                <div className="h-32 w-full overflow-hidden bg-neutral-900">
                  {(pkg.imageUrl ?? pkg.images[0]) && (
                    <img
                      src={(pkg.imageUrl ?? pkg.images[0]) as string}
                      alt={pkg.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="p-3.5">
                  <p className="truncate text-sm font-semibold text-white">{pkg.title}</p>
                  <p className="mt-1 text-xs font-semibold text-red-400 tabular-nums">
                    {formatBdt(pkg.pricePerGuest)} / guest
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
