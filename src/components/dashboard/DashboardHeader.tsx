"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api-client";
import { DASHBOARD_ROUTES } from "@/lib/constants";
import { getProfile } from "@/services/user.service";

function getPageMeta(pathname: string): { title: string; subtitle?: string; breadcrumb?: string } {
  if (pathname === "/dashboard/admin") {
    return { title: "Admin Overview", subtitle: "Platform-wide metrics, analytics, and recent activity", breadcrumb: "Admin / Overview" };
  }
  if (pathname.startsWith("/dashboard/admin/managers")) {
    return { title: "Manage Catering Managers", subtitle: "Authorize, monitor, and manage catering partners", breadcrumb: "Admin / Managers" };
  }
  if (pathname.startsWith("/dashboard/admin/customers")) {
    return { title: "Manage Customers", subtitle: "View accounts, booking history, and role permissions", breadcrumb: "Admin / Customers" };
  }
  if (pathname.startsWith("/dashboard/admin/packages")) {
    return { title: "Manage Catering Packages", subtitle: "Oversee platform packages, visibility, and pricing", breadcrumb: "Admin / Packages" };
  }
  if (pathname.startsWith("/dashboard/admin/categories")) {
    return { title: "Manage Categories", subtitle: "Create and organize catering service categories", breadcrumb: "Admin / Categories" };
  }
  if (pathname.startsWith("/dashboard/admin/bookings")) {
    return { title: "Manage All Bookings", subtitle: "Monitor platform bookings, statuses, and reported issues", breadcrumb: "Admin / Bookings" };
  }
  if (pathname.startsWith("/dashboard/admin/transactions")) {
    return { title: "Manage Transactions", subtitle: "Track Stripe payments, revenue, and pending settlements", breadcrumb: "Admin / Transactions" };
  }
  if (pathname.startsWith("/dashboard/manager/bookings/")) {
    return { title: "Booking Details", subtitle: "Inspect the request, package menu and event workflow", breadcrumb: "Manager / Booking Details" };
  }
  if (pathname.startsWith("/dashboard/manager/bookings")) {
    return { title: "Manage Booking Requests", subtitle: "Accept, reject and progress every booking request on the platform", breadcrumb: "Manager / Bookings" };
  }
  if (pathname === "/dashboard/customer") return { title: "Dashboard Overview" };
  if (pathname.startsWith("/dashboard/customer/packages")) return { title: "Explore Catering Packages" };
  if (pathname.startsWith("/dashboard/customer/bookings/")) return { title: "Booking Details" };
  if (pathname.startsWith("/dashboard/customer/bookings")) return { title: "My Bookings" };
  if (pathname.startsWith("/dashboard/customer/payments")) return { title: "Payment History" };
  if (pathname.startsWith("/dashboard/customer/profile")) return { title: "Profile Management" };
  return { title: "Dashboard" };
}

interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  time: string;
}

export function DashboardHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [profileName, setProfileName] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    getProfile(controller.signal)
      .then((p) => {
        if (p.name) setProfileName(p.name);
        if (p.image) setProfileImage(p.image);
      })
      .catch(() => {
        /* fallback to session */
      });

    const handleUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ name?: string; image?: string | null }>).detail;
      if (detail?.name) setProfileName(detail.name);
      if (detail?.image !== undefined) setProfileImage(detail.image);
    };
    window.addEventListener("feastora:profile-updated", handleUpdated);

    return () => {
      controller.abort();
      window.removeEventListener("feastora:profile-updated", handleUpdated);
    };
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    try {
      const saved = localStorage.getItem(`feastora:read-notifs:${user.id}`);
      if (saved) setReadIds(JSON.parse(saved) as string[]);
    } catch {
      // ignore
    }

    const role = user.role ?? "customer";
    const endpoint =
      role === "admin"
        ? "/admin/bookings?limit=5"
        : role === "manager"
          ? "/bookings/manager?limit=5"
          : "/bookings/customer?limit=5";
    const baseHref =
      role === "admin"
        ? "/dashboard/admin/bookings"
        : role === "manager"
          ? "/dashboard/manager/bookings"
          : "/dashboard/customer/bookings";

    const controller = new AbortController();
    api
      .get<{ items?: Array<Record<string, unknown>> }>(endpoint, {
        auth: true,
        signal: controller.signal,
      })
      .then((res) => {
        const list = res?.items ?? [];
        setNotifications(
          list.slice(0, 5).map((b) => ({
            id: String(b.id ?? b._id ?? ""),
            title: `Booking ${String(b.bookingRef ?? "")} · ${String(b.bookingStatus ?? "Pending")}`,
            subtitle: `${String(b.customerName ?? "Event")} · $${Number(b.totalAmount ?? 0).toLocaleString()}`,
            href: baseHref,
            time: b.createdAt ? new Date(String(b.createdAt)).toLocaleDateString() : "",
          })),
        );
      })
      .catch(() => setNotifications([]));

    return () => controller.abort();
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (!notifOpen) return;
    const onDown = (e: PointerEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [notifOpen]);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markAsRead = (id: string) => {
    if (!user?.id || readIds.includes(id)) return;
    const next = [...readIds, id];
    setReadIds(next);
    try {
      localStorage.setItem(`feastora:read-notifs:${user.id}`, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const markAllRead = () => {
    if (!user?.id) return;
    const next = notifications.map((n) => n.id);
    setReadIds(next);
    try {
      localStorage.setItem(`feastora:read-notifs:${user.id}`, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const { title, subtitle, breadcrumb } = getPageMeta(pathname);
  const displayName = profileName || user?.name || "Customer";
  const displayImage = profileImage ?? user?.image ?? null;
  const displayEmail = user?.email || "";
  const initial = displayName.charAt(0).toUpperCase();
  // Session role decides the dashboard root; a missing role fails closed to customer.
  const profileHref = `${DASHBOARD_ROUTES[user?.role ?? "customer"]}/profile`;

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-black/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("feastora:toggle-sidebar"))}
            aria-label="Open navigation menu"
            className="rounded-xl border border-white/10 bg-white/[0.03] p-2 text-neutral-300 transition-colors hover:border-red-500/40 hover:text-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            {breadcrumb && (
              <p className="text-[11px] font-medium uppercase tracking-wider text-red-400">
                {breadcrumb}
              </p>
            )}
            <h1 className="font-heading text-base font-semibold text-white sm:text-lg">
              {title}
            </h1>
            {subtitle && (
              <p className="hidden text-xs text-neutral-400 sm:block">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Notifications"
              className="relative flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-neutral-300 transition hover:border-red-500/40 hover:text-white"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
                <aside
                  aria-label="Notifications drawer"
                  className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-neutral-950 shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <Bell className="h-4 w-4 text-red-400" />
                      <h2 className="font-heading text-base font-semibold text-white">
                        Notifications
                      </h2>
                      {unreadCount > 0 && (
                        <span className="rounded-full bg-red-600/20 px-2 py-0.5 text-[11px] font-semibold text-red-300">
                          {unreadCount} unread
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-400 hover:text-red-300"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Mark all read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        aria-label="Close notifications"
                        className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/5 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
                    {notifications.length === 0 ? (
                      <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                        <Bell className="h-8 w-8 text-neutral-600" />
                        <p className="mt-3 text-sm font-medium text-neutral-300">
                          You&apos;re all caught up
                        </p>
                        <p className="mt-1 text-xs text-neutral-500">
                          Booking updates, quotations, and payment confirmations will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((n) => {
                        const unread = !readIds.includes(n.id);
                        return (
                          <Link
                            key={n.id}
                            href={n.href}
                            onClick={() => {
                              markAsRead(n.id);
                              setNotifOpen(false);
                            }}
                            className={`block rounded-2xl border p-3.5 text-xs transition ${
                              unread
                                ? "border-red-500/35 bg-red-500/10 text-white"
                                : "border-white/10 bg-white/[0.02] text-neutral-400 hover:bg-white/[0.04]"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-white">{n.title}</p>
                              {unread && (
                                <span className="mt-1 size-2 shrink-0 rounded-full bg-red-500" />
                              )}
                            </div>
                            <p className="mt-1 text-xs text-neutral-300">{n.subtitle}</p>
                            {n.time && (
                              <p className="mt-2 text-[11px] text-neutral-500">{n.time}</p>
                            )}
                          </Link>
                        );
                      })
                    )}
                  </div>
                </aside>
              </div>
            )}
          </div>

          <Link
            href={profileHref}
            className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5 transition-colors hover:border-red-500/40"
          >
            {displayImage ? (
              <img
                src={displayImage}
                alt={displayName}
                className="size-7 rounded-full object-cover"
              />
            ) : (
              <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-red-800 text-xs font-bold text-white">
                {initial}
              </span>
            )}
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold text-white">{displayName}</p>
              {displayEmail && (
                <p className="text-[10px] text-neutral-400">{displayEmail}</p>
              )}
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
