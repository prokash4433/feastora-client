"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { DASHBOARD_ROUTES } from "@/lib/constants";
import { getProfile } from "@/services/user.service";

function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard/customer") return "Dashboard Overview";
  if (pathname.startsWith("/dashboard/customer/packages")) return "Explore Catering Packages";
  if (pathname.startsWith("/dashboard/customer/bookings/")) return "Booking Details";
  if (pathname.startsWith("/dashboard/customer/bookings")) return "My Bookings";
  if (pathname.startsWith("/dashboard/customer/payments")) return "Payment History";
  if (pathname.startsWith("/dashboard/customer/profile")) return "Profile Management";
  return "Dashboard";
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

  const title = getPageTitle(pathname);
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
            <h1 className="font-heading text-base font-semibold text-white sm:text-lg">
              {title}
            </h1>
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
