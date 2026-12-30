"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ChefHat, ChevronDown, LayoutDashboard, LogOut, Menu, Search, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { AUTH_ROUTES, DASHBOARD_ROUTES, NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { signOut } from "@/services/auth.service";

/** Which chrome the link belongs to: the desktop bar or the mobile panel. */
type NavLinkVariant = "bar" | "row";

interface ActiveLinkProps {
  href: string;
  label: string;
  baseClass: string;
  activeClass: string;
  idleClass: string;
  /** Underline indicator (desktop bar only — rows use a background tint). */
  underline?: boolean;
  onClick?: () => void;
}

/**
 * Leaf that reads the current URL and paints the active state.
 *
 * The `usePathname()` call lives here — the smallest possible unit — and every
 * usage site wraps this component in `<Suspense>` with an idle-link fallback.
 * Next 16's instant-navigation validation (see
 * `next/dist/docs/messages/blocking-prerender-client-hook.md`) rejects URL
 * hooks that run outside a Suspense boundary while prerendering; isolating the
 * read keeps the full navbar in the static shell.
 */
function ActiveLink({
  href,
  label,
  baseClass,
  activeClass,
  idleClass,
  underline,
  onClick,
}: ActiveLinkProps) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(baseClass, active ? activeClass : idleClass)}
    >
      {label}
      {active && underline && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-red-500"
        />
      )}
    </Link>
  );
}

interface NavLinkProps {
  href: string;
  label: string;
  variant: NavLinkVariant;
  onClick?: () => void;
}

/**
 * Navigation link with active-state styling.
 *
 * Renders the same link twice: the Suspense fallback (idle state, part of the
 * prerendered static shell) and the URL-aware leaf that upgrades it after
 * hydration. The markup is identical, so nothing shifts when the boundary
 * resolves.
 */
function NavLink({ href, label, variant, onClick }: NavLinkProps) {
  const baseClass =
    variant === "bar"
      ? "relative py-1 text-sm font-medium tracking-wide transition-colors focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
      : "rounded-md px-3 py-2.5 text-base font-medium transition-colors";
  const activeClass = variant === "bar" ? "text-white" : "bg-red-600/15 text-white";
  const idleClass =
    variant === "bar"
      ? "text-red-500 hover:text-white"
      : "text-red-500 hover:bg-white/5 hover:text-white";

  return (
    <Suspense
      fallback={
        <Link href={href} onClick={onClick} className={cn(baseClass, idleClass)}>
          {label}
        </Link>
      }
    >
      <ActiveLink
        href={href}
        label={label}
        baseClass={baseClass}
        activeClass={activeClass}
        idleClass={idleClass}
        underline={variant === "bar"}
        onClick={onClick}
      />
    </Suspense>
  );
}

/**
 * Site navbar — FR-001.
 *
 * Brand: red ChefHat icon + "Feastora" Playfair wordmark · links: Home,
 * Catering Services, About Us, Contact · guests see Login/Register, signed-in
 * users see their avatar with a Dashboard/Logout dropdown · full mobile panel
 * under the md breakpoint.
 *
 * Colour scheme from the assignment reference: black background, red
 * navigation text and icons, red buttons with white text — one consistent
 * black-and-red identity across desktop bar and mobile menu.
 *
 * Session state comes from AuthProvider (backed by Better Auth); Logout
 * revokes the session server-side and returns to the home page (FR-016).
 */
export function Navbar() {
  const { status, user } = useAuth();
  const router = useRouter();
  const isAuthenticated = status === "authenticated" && user !== null;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the profile dropdown on outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const closeMobile = () => setMobileOpen(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    closeMobile();
    router.push(q ? `/packages?q=${encodeURIComponent(q)}` : "/packages");
  };

  /**
   * Secure logout (FR-016): Better Auth revokes the session and clears the
   * cookie, the cached JWT is dropped, then the user returns home. A failed
   * sign-out still leaves the page — the server-side session is authoritative
   * and the next request simply re-checks it.
   */
  const handleLogout = async () => {
    setMenuOpen(false);
    closeMobile();
    try {
      await signOut();
    } catch (error) {
      console.error("[auth] sign-out failed:", error);
    }
    router.push("/");
    router.refresh();
  };

  const initials = user
    ? user.name
        .split(" ")
        .map((part) => part.charAt(0))
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "";

  const authButtons = (size: "sm" | "md") =>
    isAuthenticated && user ? null : (
      <>
        <Link
          href={AUTH_ROUTES.login}
          onClick={closeMobile}
          className={cn(
            "rounded-md bg-red-600 font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
            size === "sm" ? "px-4 py-2 text-sm" : "px-4 py-2.5 text-base",
          )}
        >
          Login
        </Link>
        <Link
          href={AUTH_ROUTES.register}
          onClick={closeMobile}
          className={cn(
            "rounded-md bg-red-600 font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
            size === "sm" ? "px-4 py-2 text-sm" : "px-4 py-2.5 text-base",
          )}
        >
          Register
        </Link>
      </>
    );

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:h-20">
        {/* Brand — red icon + elegant wordmark */}
        <Link
          href="/"
          onClick={closeMobile}
          className="flex shrink-0 items-center gap-2.5 focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <ChefHat
            className="h-7 w-7 text-red-500 transition-transform duration-200 hover:scale-110 md:h-8 md:w-8"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="font-heading text-2xl font-semibold tracking-wide text-red-500 md:text-[1.7rem]">
            Feastora
          </span>
        </Link>

        {/* Primary navigation — desktop */}
        <nav className="hidden items-center gap-5 md:flex lg:gap-7" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.href} href={link.href} label={link.label} variant="bar" />
          ))}
          <NavLink href="/dashboard" label="Dashboard" variant="bar" />
        </nav>

        {/* Search bar — desktop */}
        <form onSubmit={handleSearch} className="relative hidden lg:block">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search packages..."
            aria-label="Search catering packages"
            className="w-48 rounded-xl border border-white/15 bg-neutral-950 py-2 pl-9 pr-3 text-xs text-white placeholder:text-neutral-500 transition-all focus:w-60 focus:border-red-500 focus:outline-none"
          />
        </form>

        {/* Actions — desktop */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-red-500 bg-red-600/20 text-sm font-semibold text-white">
                  {user.image ? (
                    // Avatar URLs come from the ImgBB upload API and are
                    // stored on the user record; revisit with next/image
                    // if an image loader lands (Stage 2, FR-010).
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    initials
                  )}
                </span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-red-500 transition-transform duration-200",
                    menuOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-3 w-60 overflow-hidden rounded-lg border border-red-500/30 bg-black shadow-2xl shadow-black/60"
                >
                  <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-red-500 bg-red-600/20 text-xs font-semibold text-white">
                      {user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.image}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initials
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-red-400">{user.email}</p>
                    </div>
                  </div>
                  <Link
                    href={DASHBOARD_ROUTES[user.role]}
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      closeMobile();
                    }}
                    className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-600 hover:text-white"
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-4 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-600 hover:text-white"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            authButtons("sm")
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="rounded-md p-2 text-red-500 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 md:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile panel */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-black md:hidden">
          <nav className="flex flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Mobile">
            <form onSubmit={handleSearch} className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catering packages..."
                aria-label="Search catering packages"
                className="w-full rounded-xl border border-white/15 bg-neutral-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500 focus:border-red-500 focus:outline-none"
              />
            </form>
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                label={link.label}
                variant="row"
                onClick={closeMobile}
              />
            ))}
            <NavLink
              href="/dashboard"
              label="Dashboard"
              variant="row"
              onClick={closeMobile}
            />
            <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-4">
              {isAuthenticated && user ? (
                <>
                  {/* Signed-in identity — renders the ImgBB avatar everywhere */}
                  <div className="flex items-center gap-3 pb-1">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-red-500 bg-red-600/20 text-xs font-semibold text-white">
                      {user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.image}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initials
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-red-400">{user.email}</p>
                    </div>
                  </div>
                  <Link
                    href={DASHBOARD_ROUTES[user.role]}
                    onClick={closeMobile}
                    className="rounded-md bg-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-red-700"
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-md border border-red-600 px-4 py-2.5 text-center text-sm font-semibold text-red-500 transition-colors hover:bg-red-600 hover:text-white"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex gap-3">{authButtons("md")}</div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
