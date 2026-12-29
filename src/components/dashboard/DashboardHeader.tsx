"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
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

export function DashboardHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [profileName, setProfileName] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);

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
