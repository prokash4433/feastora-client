"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, Line, LineChart,
  PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  CalendarCheck, CheckCircle2, DollarSign, Package, ShieldCheck, Users,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/AdminPrimitives";
import { MediaThumbnail, UserAvatar } from "@/components/ui/MediaThumbnails";
import { adminService } from "@/services/admin.service";
import type {
  AdminDashboardStats, BookingAnalytics, DateRange, RecentActivities,
  RevenueAnalytics, UserGrowthPoint,
} from "@/types/admin";

// Revenue graph er design dekhar jonno true. Ashol data dekhate false korun.
const DEMO = false;

const DEMO_REVENUE = [
  12000, 18000, 27000, 16000, 9000, 32000, 39000, 22000, 19000, 30000, 21000, 35000,
].map((revenue, i) => ({ period: `2026-${String(i + 1).padStart(2, "0")}`, revenue }));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-01-05" -> "5 Jan", "2026-01" -> "Jan"
function formatDate(period: string) {
  const match = /^\d{4}-(\d{2})(?:-(\d{2}))?/.exec(period);
  if (!match) return period;
  const month = MONTHS[Number(match[1]) - 1];
  return match[2] ? `${Number(match[2])} ${month}` : month;
}

const taka = (value: number) => `৳${value.toLocaleString("en-IN")}`;
const shortTaka = (value: number) =>
  value >= 1000 ? `৳${+(value / 1000).toFixed(1)}k` : `৳${value}`;

const RANGES: Array<{ value: DateRange; label: string }> = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "6m", label: "6M" },
  { value: "12m", label: "12M" },
];

const COLORS: Record<string, string> = {
  completed: "#34d399", pending: "#fbbf24", cancelled: "#f87171",
  approved: "#60a5fa", confirmed: "#60a5fa", rejected: "#fb7185",
  revenue: "#ef4444", average: "#fbbf24", customers: "#60a5fa", managers: "#f87171",
};
const color = (key: string) => COLORS[key.toLowerCase()] ?? "#a78bfa";

const TABS = ["Customers", "Packages", "Bookings", "Transactions"] as const;
const AXIS = { stroke: "#737373", fontSize: 10, tickLine: false, axisLine: false } as const;
const TOOLTIP = {
  contentStyle: { background: "#0a0a0aee", border: "1px solid #ffffff1a", borderRadius: 12, fontSize: 12 },
  itemStyle: { color: "#e5e5e5", textTransform: "capitalize" as const },
  labelStyle: { color: "#fff", fontWeight: 600 },
};

function Panel({ title, extra, className = "", children }: {
  title: string; extra?: ReactNode; className?: string; children: ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className={`min-w-0 rounded-2xl border border-white/10 bg-gradient-to-b from-[#120303] to-[#050000] p-4 ${className}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {extra}
      </div>
      {children}
    </motion.section>
  );
}

function Legend({ keys }: { keys: string[] }) {
  return (
    <div className="flex gap-3 text-[11px] capitalize text-neutral-400">
      {keys.map((k) => (
        <span key={k} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: color(k) }} />
          {k}
        </span>
      ))}
    </div>
  );
}

function Row({ media, title, sub, end }: { media?: ReactNode; title: string; sub: string; end: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2 transition-colors hover:border-red-500/30">
      {media}
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-white">{title}</p>
        <p className="truncate text-[11px] text-neutral-500">{sub}</p>
      </div>
      {end}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [range, setRange] = useState<DateRange>("12m");
  const [tab, setTab] = useState<(typeof TABS)[number]>("Customers");
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [revenue, setRevenue] = useState<RevenueAnalytics | null>(null);
  const [bookings, setBookings] = useState<BookingAnalytics | null>(null);
  const [growth, setGrowth] = useState<UserGrowthPoint[]>([]);
  const [activities, setActivities] = useState<RecentActivities | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const animated = !useReducedMotion();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setError(null);

    Promise.all([
      adminService.getStats(range, signal),
      adminService.getRevenue(range, signal),
      adminService.getBookingsAnalytics(range, signal),
      adminService.getUserGrowth(range, signal),
      adminService.getActivities(signal),
    ])
      .then(([s, r, b, u, a]) => {
        setStats(s);
        setRevenue(r);
        setBookings(b);
        setGrowth(u);
        setActivities(a);
      })
      .catch((err) => {
        if (!signal.aborted) setError(err?.message ?? "Failed to load admin dashboard data.");
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [range]);

  const cards = [
    { label: "Customers", value: stats?.totalCustomers, icon: Users },
    { label: "Managers", value: stats?.totalManagers, icon: ShieldCheck },
    { label: "Packages", value: stats?.totalPackages, icon: Package },
    { label: "Bookings", value: stats?.totalBookings, icon: CalendarCheck },
    { label: "Completed", value: stats?.completedEvents, icon: CheckCircle2 },
    { label: "Revenue", value: stats?.totalRevenue, icon: DollarSign, prefix: "৳" },
  ];

  const series: Array<{ period: string; revenue: number }> = DEMO
    ? DEMO_REVENUE
    : (revenue?.series ?? []);
  const revenueData = series.map((point, i) => {
    const recent = series.slice(Math.max(0, i - 2), i + 1);
    const sum = recent.reduce((acc, p) => acc + p.revenue, 0);
    return { ...point, average: Math.round(sum / recent.length) };
  });
  const distribution = bookings?.statusDistribution ?? [];
  const total = distribution.reduce((sum, d) => sum + d.count, 0);
  const rings = distribution.map((d) => ({ ...d, fill: color(d.status) }));

  const lists: Record<(typeof TABS)[number], ReactNode[]> = {
    Customers: (activities?.recentCustomers ?? []).map((c) => (
      <Row key={c.id} media={<UserAvatar src={c.image} name={c.name} />} title={c.name} sub={c.email} end={<StatusBadge status={c.status} />} />
    )),
    Packages: (activities?.recentPackages ?? []).map((p) => (
      <Row key={p.id} media={<MediaThumbnail src={p.image} alt={p.name} />} title={p.name} sub={p.category}
        end={<span className="text-xs font-semibold text-emerald-400">৳{p.pricePerPerson}/person</span>} />
    )),
    Bookings: (activities?.recentBookings ?? []).map((b) => (
      <Row key={b.id} media={<MediaThumbnail src={b.packageImage} alt={b.bookingRef} />} title={`${b.bookingRef} · ${b.customerName}`}
        sub={taka(b.totalAmount)} end={<StatusBadge status={b.bookingStatus} />} />
    )),
    Transactions: (activities?.recentTransactions ?? []).map((t) => (
      <Row key={t.id} title={taka(t.amount)} sub={t.paymentMethod.toUpperCase()} end={<StatusBadge status={t.status} />} />
    )),
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold text-white">Platform Overview</h2>
            <p className="text-xs text-neutral-500">Live metrics, revenue trends, and activity.</p>
          </div>
          <div className="flex gap-1 rounded-full border border-white/10 bg-black p-1">
            {RANGES.map((r) => (
              <button key={r.value} type="button" onClick={() => setRange(r.value)}
                className={`relative rounded-full px-3 py-1 text-xs font-medium ${range === r.value ? "text-white" : "text-neutral-500 hover:text-white"}`}>
                {range === r.value && <motion.span layoutId="range" className="absolute inset-0 rounded-full bg-red-600" />}
                <span className="relative">{r.label}</span>
              </button>
            ))}
          </div>
        </div>

        {error && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{error}</div>}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {cards.map(({ label, value, icon: Icon, prefix = "" }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }} whileHover={{ y: -3 }}
              className="rounded-xl border border-white/10 bg-gradient-to-br from-[#1c0404] to-black p-3 transition-colors hover:border-red-500/40">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-[11px]">{label}</span>
                <Icon className="size-3.5 text-red-400" />
              </div>
              <p className="mt-1 truncate text-xl font-bold tabular-nums text-white">
                {loading ? "—" : `${prefix}${(value ?? 0).toLocaleString()}`}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {/* Revenue Analytics */}
          <Panel className="lg:col-span-3" title="Revenue Analytics"
            extra={<Legend keys={["revenue", "average"]} />}>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData} margin={{ top: 22, right: 15, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke="#ffffff40" />
                  <XAxis dataKey="period" tickFormatter={(v) => formatDate(String(v)) ?? ""} padding={{ left: 15, right: 15 }}
                    stroke="#e5e5e5" fontSize={11} tickLine={false} tickMargin={10}
                    axisLine={{ stroke: "#e5e5e5", strokeWidth: 2 }} />
                  <YAxis width={55} tickCount={6} tickFormatter={shortTaka} stroke="#a3a3a3"
                    fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip {...TOOLTIP} labelFormatter={(label) => formatDate(String(label))}
                    formatter={(value) => taka(Number(value))} />
                  <Line type="linear" dataKey="average" name="Average" stroke={color("average")}
                    strokeWidth={2} dot={{ r: 4.5, fill: color("average"), strokeWidth: 0 }}
                    isAnimationActive={animated} />
                  <Line type="linear" dataKey="revenue" name="Revenue" stroke={color("revenue")}
                    strokeWidth={2} dot={{ r: 4.5, fill: color("revenue"), strokeWidth: 0 }}
                    isAnimationActive={animated}>
                    {revenueData.length <= 12 && (
                      <LabelList dataKey="revenue" position="top" offset={9} fill="#fff" fontSize={10}
                        formatter={(value: unknown) => shortTaka(Number(value))} />
                    )}
                  </Line>
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Booking Status">
            <div className="relative h-44">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart data={rings} innerRadius="45%" outerRadius="100%" startAngle={90} endAngle={-270} barSize={9}>
                  <PolarAngleAxis type="number" domain={[0, total || 1]} tick={false} />
                  <RadialBar dataKey="count" background={{ fill: "#ffffff0d" }} cornerRadius={9} isAnimationActive={animated} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-white">{total}</span>
                <span className="text-[10px] text-neutral-500">total</span>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {distribution.map((d) => (
                <p key={d.status} className="flex items-center gap-1.5 text-[11px] capitalize text-neutral-400">
                  <span className="size-2 rounded-full" style={{ background: color(d.status) }} />
                  {d.status}
                  <b className="ml-auto text-white">{total ? Math.round((d.count / total) * 100) : 0}%</b>
                </p>
              ))}
            </div>
          </Panel>

          <Panel className="lg:col-span-2" title="Booking Analytics" extra={<Legend keys={["completed", "pending", "cancelled"]} />}>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bookings?.series ?? []} barGap={3}>
                  <CartesianGrid vertical={false} stroke="#ffffff0d" />
                  <XAxis dataKey="period" tickFormatter={(v) => formatDate(String(v)) ?? ""} {...AXIS} />
                  <YAxis width={28} allowDecimals={false} {...AXIS} />
                  <Tooltip {...TOOLTIP} cursor={{ fill: "#ffffff08" }} />
                  {["completed", "pending", "cancelled"].map((k) => (
                    <Bar key={k} dataKey={k} fill={color(k)} maxBarSize={10} radius={10} isAnimationActive={animated} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel className="lg:col-span-3" title="User Growth" extra={<Legend keys={["customers", "managers"]} />}>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growth}>
                  <XAxis dataKey="period" tickFormatter={(v) => formatDate(String(v)) ?? ""} {...AXIS} />
                  <YAxis width={28} allowDecimals={false} {...AXIS} />
                  <Tooltip {...TOOLTIP} />
                  {["customers", "managers"].map((k) => (
                    <Area key={k} type="monotone" dataKey={k} stroke={color(k)} strokeWidth={2}
                      fill={color(k)} fillOpacity={0.15} isAnimationActive={animated} />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <Panel title="Recent Activity"
          extra={
            <div className="flex flex-wrap gap-1">
              {TABS.map((t) => (
                <button key={t} type="button" onClick={() => setTab(t)}
                  className={`relative px-2.5 py-1 text-xs ${tab === t ? "text-white" : "text-neutral-500 hover:text-white"}`}>
                  {t}
                  {tab === t && <motion.span layoutId="tab" className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-red-500" />}
                </button>
              ))}
            </div>
          }>
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}
              className="grid max-h-64 gap-2 overflow-y-auto md:grid-cols-2">
              {lists[tab].length ? lists[tab] : (
                <p className="py-6 text-center text-xs text-neutral-500 md:col-span-2">No recent {tab.toLowerCase()}.</p>
              )}
            </motion.div>
          </AnimatePresence>
        </Panel>
      </div>
    </MotionConfig>
  );
}