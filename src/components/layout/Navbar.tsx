 

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChefHat, ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { Playfair_Display } from "next/font/google";

const brandFont = Playfair_Display({ subsets: ["latin"], weight: ["600", "700"] });

export type NavbarUser = {
  name: string;
  image?: string; // profile image URL
};

type NavbarProps = {
  user?: NavbarUser | null; // null / undefined = not logged in
  onLogout?: () => void;
};

const links = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/catering-services" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const Navbar = ({ user = null, onLogout }: NavbarProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // close profile dropdown on outside click / Escape
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const avatar = user?.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.image} alt={user.name} className="h-9 w-9 rounded-full object-cover" />
  ) : (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E32636] font-semibold text-white">
      {user?.name?.charAt(0).toUpperCase()}
    </span>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-[#E32636]/30 bg-black">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5" aria-label="Feastora home">
          <ChefHat className="h-8 w-8 text-[#E32636]" strokeWidth={1.75} />
          <span className={`${brandFont.className} text-[1.7rem] font-bold tracking-wide text-[#E32636]`}>
            Feastora
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-9 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="group relative py-2 text-[0.95rem] font-medium text-[#E32636] transition-colors hover:text-[#ff4d5a]"
              >
                {l.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#E32636] transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            </li>
          ))}
          {user && (
            <li>
              <Link
                href="/dashboard"
                className="group relative py-2 text-[0.95rem] font-medium text-[#E32636] transition-colors hover:text-[#ff4d5a]"
              >
                Dashboard
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#E32636] transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            </li>
          )}
        </ul>

        {/* Desktop auth area */}
        <div className="hidden items-center gap-3 lg:flex">
          {!user ? (
            <>
              <Link
                href="/login"
                className="rounded-full bg-[#E32636] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c41e2c]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[#E32636] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c41e2c]"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full border border-[#E32636]/50 p-1 pr-3 transition hover:border-[#E32636]"
              >
                {avatar}
                <ChevronDown
                  className={`h-4 w-4 text-[#E32636] transition-transform ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-3 w-56 overflow-hidden rounded-xl border border-[#E32636]/40 bg-black shadow-[0_12px_40px_rgba(227,38,54,0.18)]"
                >
                  <div className="border-b border-[#E32636]/25 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-[#E32636] hover:bg-[#E32636]/10"
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout?.();
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-[#E32636] hover:bg-[#E32636]/10"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="rounded-md p-2 text-[#E32636] lg:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-[#E32636]/25 bg-black px-4 pb-6 pt-3 lg:hidden">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="block border-b border-[#E32636]/15 py-3.5 font-medium text-[#E32636]"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            {user && (
              <li>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="block border-b border-[#E32636]/15 py-3.5 font-medium text-[#E32636]"
                >
                  Dashboard
                </Link>
              </li>
            )}
          </ul>

          {!user ? (
            <div className="mt-5 flex gap-3">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full bg-[#E32636] py-3 text-center text-sm font-semibold text-white"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full bg-[#E32636] py-3 text-center text-sm font-semibold text-white"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="mt-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {avatar}
                <span className="text-sm font-semibold text-white">{user.name}</span>
              </div>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onLogout?.();
                }}
                className="flex items-center gap-2 rounded-full bg-[#E32636] px-5 py-2.5 text-sm font-semibold text-white"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;