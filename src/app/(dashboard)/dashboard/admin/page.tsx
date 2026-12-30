"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CalendarCheck,
  CheckCircle2,
  DollarSign,
  Package,
  ShieldCheck,
  Users,
} from "lucide-react";
import { StatCard, StatusBadge } from "@/components/admin/AdminPrimitives";
import { MediaThumbnail, UserAvatar } from "@/components/ui/MediaThumbnails";
import { adminService } from "@/services/admin.service";
import type {
  AdminDashboardStats,
  BookingAnalytics,
  DateRange,
  RecentActivities,
  RevenueAnalytics,
  UserGrowthPoint,
} from "@/types/admin";

const RANGE_OPTIONS: Array<{ value: DateRange; label: string }> = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "6m", label: "Last 6 Months" },
  { value: "12m", label: "Last 12 Months" },
];

const PIE_COLORS = ["#10b981", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6"];

export default function AdminDashboardPage() {
  const [range, setRange] = useState<DateRange>("30d");
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [revenue, setRevenue] = useState<RevenueAnalytics | null>(null);
  const [bookings, setBookings] = useState<BookingAnalytics | null>(null);
  const [userGrowth, setUserGrowth] = useState<UserGrowthPoint[]>([]);
  const [activities, setActivities] = useState<RecentActivities | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    Promise.all([
      adminService.getStats(range, controller.signal),
      adminService.getRevenue(range, controller.signal),
      adminService.getBookingsAnalytics(range, controller.signal),
      adminService.getUserGrowth(range, controller.signal),
      adminService.getActivities(controller.signal),
    ])
      .then(([s, r, b, u, a]) => {
        setStats(s);
        setRevenue(r);
        setBookings(b);
        setUserGrowth(u);
        setActivities(a);
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setError(err?.message ?? "Failed to load admin dashboard data.");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-semibold text-white">
            Platform Overview
          </h2>
          <p className="text-sm text-neutral-400">
            Live metrics, revenue trends, and activity aggregated from MongoDB.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-neutral-950 p-1">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                range === opt.value
                  ? "bg-red-600 text-white"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* 6 Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Registered Customers"
          value={loading ? "—" : (stats?.totalCustomers ?? 0).toLocaleString()}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Total Catering Managers"
          value={loading ? "—" : (stats?.totalManagers ?? 0).toLocaleString()}
          icon={<ShieldCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Total Catering Packages"
          value={loading ? "—" : (stats?.totalPackages ?? 0).toLocaleString()}
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          label="Total Bookings"
          value={loading ? "—" : (stats?.totalBookings ?? 0).toLocaleString()}
          hint={`In selected period (${range})`}
          icon={<CalendarCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Total Completed Events"
          value={loading ? "—" : (stats?.completedEvents ?? 0).toLocaleString()}
          hint={`In selected period (${range})`}
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          label="Total Revenue Received"
          value={
            loading
              ? "—"
              : `$${(stats?.totalRevenue ?? 0).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
          }
          hint={
            revenue
              ? `${revenue.growthPercent >= 0 ? "+" : ""}${revenue.growthPercent}% vs previous period`
              : undefined
          }
          icon={<DollarSign className="h-5 w-5" />}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* A. Revenue Analytics */}
        <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-semibold text-white">
                Revenue Analytics
              </h3>
              <p className="text-xs text-neutral-400">
                Current: ${(revenue?.currentPeriodRevenue ?? 0).toLocaleString()} · Previous: $
                {(revenue?.previousPeriodRevenue ?? 0).toLocaleString()}
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenue?.series ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="period" stroke="#a3a3a3" fontSize={12} />
                <YAxis stroke="#a3a3a3" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a0a0a",
                    borderColor: "#262626",
                    borderRadius: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#ef4444"
                  fill="#ef4444"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* B. Booking Analytics */}
        <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-5">
          <div className="mb-4">
            <h3 className="font-heading text-base font-semibold text-white">
              Booking Analytics
            </h3>
            <p className="text-xs text-neutral-400">
              Completed, pending, and cancelled bookings over time
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bookings?.series ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="period" stroke="#a3a3a3" fontSize={12} />
                <YAxis stroke="#a3a3a3" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a0a0a",
                    borderColor: "#262626",
                    borderRadius: "12px",
                  }}
                />
                <Legend />
                <Bar dataKey="completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cancelled" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* C. Booking Status Distribution */}
        <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-5">
          <div className="mb-4">
            <h3 className="font-heading text-base font-semibold text-white">
              Booking Status Distribution
            </h3>
            <p className="text-xs text-neutral-400">Percentage breakdown by status</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bookings?.statusDistribution ?? []}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {(bookings?.statusDistribution ?? []).map((entry, idx) => (
                    <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a0a0a",
                    borderColor: "#262626",
                    borderRadius: "12px",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* D. User Growth Analytics */}
        <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-5">
          <div className="mb-4">
            <h3 className="font-heading text-base font-semibold text-white">
              User Growth Analytics
            </h3>
            <p className="text-xs text-neutral-400">
              New customer and catering manager registrations
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="period" stroke="#a3a3a3" fontSize={12} />
                <YAxis stroke="#a3a3a3" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a0a0a",
                    borderColor: "#262626",
                    borderRadius: "12px",
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="customers" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="managers" stroke="#ef4444" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* E. Recent Activities */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-5">
          <h3 className="mb-3 font-heading text-base font-semibold text-white">
            Recent Customers
          </h3>
          <div className="space-y-3">
            {(activities?.recentCustomers ?? []).length === 0 ? (
              <p className="text-xs text-neutral-500">No recent customers.</p>
            ) : (
              activities?.recentCustomers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2"
                >
                  <div className="flex items-center gap-3">
                    <UserAvatar src={c.image} name={c.name} />
                    <div>
                      <p className="text-sm font-medium text-white">{c.name}</p>
                      <p className="text-xs text-neutral-400">{c.email}</p>
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-5">
          <h3 className="mb-3 font-heading text-base font-semibold text-white">
            Recent Catering Packages
          </h3>
          <div className="space-y-3">
            {(activities?.recentPackages ?? []).length === 0 ? (
              <p className="text-xs text-neutral-500">No recent packages.</p>
            ) : (
              activities?.recentPackages.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2"
                >
                  <div className="flex items-center gap-3">
                    <MediaThumbnail src={p.image} alt={p.name} />
                    <div>
                      <p className="text-sm font-medium text-white">{p.name}</p>
                      <p className="text-xs text-neutral-400">{p.category}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-400">
                    ${p.pricePerPerson}/person
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-5">
          <h3 className="mb-3 font-heading text-base font-semibold text-white">
            Recent Bookings
          </h3>
          <div className="space-y-3">
            {(activities?.recentBookings ?? []).length === 0 ? (
              <p className="text-xs text-neutral-500">No recent bookings.</p>
            ) : (
              activities?.recentBookings.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2"
                >
                  <div className="flex items-center gap-3">
                    <MediaThumbnail src={b.packageImage} alt={b.bookingRef} />
                    <div>
                      <p className="text-sm font-medium text-white">
                        {b.bookingRef} · {b.customerName}
                      </p>
                      <p className="text-xs text-neutral-400">${b.totalAmount.toLocaleString()}</p>
                    </div>
                  </div>
                  <StatusBadge status={b.bookingStatus} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-5">
          <h3 className="mb-3 font-heading text-base font-semibold text-white">
            Recent Successful Transactions
          </h3>
          <div className="space-y-3">
            {(activities?.recentTransactions ?? []).length === 0 ? (
              <p className="text-xs text-neutral-500">No recent transactions.</p>
            ) : (
              activities?.recentTransactions.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-medium text-white">
                      ${t.amount.toLocaleString()}
                    </p>
                    <p className="text-xs text-neutral-400 uppercase">{t.paymentMethod}</p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
