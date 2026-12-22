"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Package,
  ShieldCheck,
  User,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { signOut } from "@/services/auth.service";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

const CUSTOMER_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard, exact: true },
  { label: "Explore Packages", href: "/dashboard/customer/packages", icon: Package },
  { label: "My Bookings", href: "/dashboard/customer/bookings", icon: CalendarCheck },
  { label: "Payment History", href: "/dashboard/customer/payments", icon: CreditCard },
  { label: "Profile", href: "/dashboard/customer/profile", icon: User },
];

const MANAGER_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard, exact: true },
  { label: "My Packages", href: "/dashboard/manager/packages", icon: Package },
  { label: "Booking Requests", href: "/dashboard/manager/bookings", icon: CalendarCheck },
  { label: "Events", href: "/dashboard/manager/events", icon: UtensilsCrossed },
  { label: "Payments", href: "/dashboard/manager/payments", icon: CreditCard },
  { label: "Profile", href: "/dashboard/manager/profile", icon: User },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
  { label: "Customers", href: "/dashboard/admin/customers", icon: Users },
  { label: "Managers", href: "/dashboard/admin/managers", icon: ShieldCheck },
  { label: "Categories", href: "/dashboard/admin/categories", icon: UtensilsCrossed },
  { label: "Packages", href: "/dashboard/admin/packages", icon: Package },
  { label: "Bookings", href: "/dashboard/admin/bookings", icon: CalendarCheck },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const handleToggle = () => setMobileOpen((prev) => !prev);
    window.addEventListener("feastora:toggle-sidebar", handleToggle);
    return () => window.removeEventListener("feastora:toggle-sidebar", handleToggle);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const role = user?.role ?? (pathname.startsWith("/dashboard/manager") ? "manager" : pathname.startsWith("/dashboard/admin") ? "admin" : "customer");
  const navItems =
    role === "admin" ? ADMIN_NAV : role === "manager" ? MANAGER_NAV : CUSTOMER_NAV;

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
    } catch {
      // ignore and redirect to login
    } finally {
      setLoggingOut(false);
      router.push("/login");
    }
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-neutral-950 px-4 py-6">
      <div>
        <div className="mb-6 flex items-center justify-between px-2">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-red-800 font-heading text-lg font-bold text-white shadow-[0_0_20px_-4px_rgba(220,38,38,0.8)]">
              F
            </span>
            <div>
              <p className="font-heading text-base font-semibold tracking-tight text-white">
                Feastora
              </p>
              <p className="text-[10px] font-medium uppercase tracking-widest text-red-400">
                {role} Portal
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-[0_8px_20px_-8px_rgba(220,38,38,0.85)]"
                    : "text-neutral-400 hover:bg-white/[0.05] hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Logout Button */}
      <div className="border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-sm font-medium text-neutral-300 transition-all duration-200 hover:border-red-500/40 hover:bg-red-600/15 hover:text-red-300 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          <span>{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-neutral-950 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[80vw] border-r border-white/10 bg-neutral-950 shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
