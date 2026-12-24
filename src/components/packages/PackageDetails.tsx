"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  ChefHat,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { PackageBookingCard } from "./PackageBookingCard";
import { PackageGallery } from "./PackageGallery";
import { PackageMenuSection } from "./PackageMenuSection";
import { cn } from "@/lib/utils";
import type { PackageDetail, PackageMenuItemsResult } from "@/types/package";

const SECTION_TABS = [
  { id: "overview", label: "Overview" },
  { id: "menu", label: "Menu" },
  { id: "details", label: "Details" },
  { id: "caterer", label: "Caterer" },
] as const;

type TabId = (typeof SECTION_TABS)[number]["id"];

/**
 * Complete Catering Package Details view (FR-040, FR-041):
 * - Breadcrumb + 5-photo gallery with lightbox
 * - Category & availability pills, title, description, 4 quick-fact cards
 * - Section jump tabs (Overview / Menu / Details / Caterer)
 * - About this package
 * - What's Included (separate `package_menu_items` MongoDB collection)
 * - Additional Information (modern 2×3 icon grid)
 * - Your Catering Manager (name & email intentionally empty for future assignment)
 * - Sticky right-hand Package Details / Booking Card with Save & Share
 */
export function PackageDetails({
  pkg,
  initialMenu,
  initialMenuError,
}: {
  pkg: PackageDetail;
  initialMenu: PackageMenuItemsResult | null;
  initialMenuError: string | null;
}) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const unavailable = pkg.isAvailable === false;

  // Lightweight scroll-spy to keep the active tab synced as the user scrolls.
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    for (const tab of SECTION_TABS) {
      const element = document.getElementById(tab.id);
      if (!element) continue;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveTab(tab.id);
            }
          }
        },
        { rootMargin: "-25% 0px -60% 0px", threshold: 0 },
      );
      observer.observe(element);
      observers.push(observer);
    }
    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  const jumpTo = (id: TabId) => {
    setActiveTab(id);
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const quickFacts = [
    {
      icon: Users,
      label: "Minimum guests",
      value: `${pkg.minGuestCount} guests`,
    },
    {
      icon: UtensilsCrossed,
      label: "Serving style",
      value: pkg.servingStyleDetail ?? pkg.servingStyle ?? "Custom service",
    },
    {
      icon: Clock,
      label: "Serving time",
      value: pkg.servingDuration ?? "Flexible",
    },
    // Only shown when the backend actually stores a lead time — inventing a
    // number here would misrepresent a real booking requirement.
    ...(typeof pkg.leadTimeDays === "number"
      ? [
          {
            icon: CalendarClock,
            label: "Book ahead",
            value: `${pkg.leadTimeDays}+ days`,
          },
        ]
      : []),
  ];

  const additionalInfoRows = [
    {
      icon: Clock,
      label: "Serving duration",
      value: pkg.servingDuration,
    },
    {
      icon: Users,
      label: "Staff included",
      value: pkg.staffIncluded,
    },
    {
      icon: CalendarDays,
      label: "Booking lead time",
      value:
        typeof pkg.leadTimeDays === "number"
          ? `Minimum ${pkg.leadTimeDays} days in advance`
          : undefined,
    },
    {
      icon: UtensilsCrossed,
      label: "Dietary options",
      value: pkg.dietaryOptions,
    },
    {
      icon: Sparkles,
      label: "Setup & cleanup",
      value: pkg.setupCleanup,
    },
    {
      icon: ShieldCheck,
      label: "Cancellation",
      value: pkg.cancellationPolicy,
    },
  ].filter((row): row is { icon: typeof Clock; label: string; value: string } =>
    Boolean(row.value),
  );

  // Real catering-manager data returned by GET /packages/:id — never a
  // placeholder identity. An empty name/email simply means no manager has
  // been assigned yet, so the UI states that instead of inventing a person
  // (and an avatar) for the package to be "managed by".
  const managerName = pkg.manager.name.trim();
  const managerEmail = pkg.manager.email.trim();
  const businessName = pkg.manager.businessName.trim();
  const businessInitial = (businessName || managerName).charAt(0).toUpperCase();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs">
        <Link
          href="/packages"
          className="text-neutral-400 transition-colors hover:text-red-400"
        >
          Packages
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-neutral-600" aria-hidden="true" />
        <span className="truncate font-medium text-white">{pkg.name}</span>
      </nav>

      {/* Hero image gallery */}
      <PackageGallery name={pkg.name} images={pkg.images} />

      {/* Main content grid — mobile: gallery -> booking card -> details; desktop: 8/4 split */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
        {/* Left column */}
        <div className="order-2 min-w-0 space-y-10 lg:order-1 lg:col-span-8">
          {/* Header summary */}
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-red-500/45 bg-red-600/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-red-300">
                {pkg.category.name}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold",
                  unavailable
                    ? "border-neutral-600/40 bg-neutral-800/70 text-neutral-300"
                    : "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full",
                    unavailable ? "bg-neutral-400" : "bg-emerald-400",
                  )}
                />
                {unavailable ? "Unavailable" : "Available"}
              </span>
            </div>

            <h1 className="mt-4 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              {pkg.name}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
              {pkg.description}
            </p>

            {/* 4 quick fact cards */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {quickFacts.map((fact) => {
                const Icon = fact.icon;
                return (
                  <div
                    key={fact.label}
                    className="group rounded-2xl border border-white/10 bg-gradient-to-b from-neutral-950 to-black p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-red-500/45 hover:shadow-[0_14px_30px_-18px_rgba(220,38,38,0.5)] motion-reduce:transform-none"
                  >
                    <Icon
                      className="h-4 w-4 text-red-500 transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                    <p className="mt-2.5 text-[11px] font-medium text-neutral-500">
                      {fact.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      {fact.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Section jump tabs */}
            <div
              className="mt-7 flex flex-wrap items-center gap-2 border-b border-white/10 pb-3"
              role="tablist"
              aria-label="Package sections"
            >
              {SECTION_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => jumpTo(tab.id)}
                    className={cn(
                      "rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200",
                      active
                        ? "bg-red-600 text-white shadow-[0_8px_20px_-8px_rgba(220,38,38,0.9)]"
                        : "text-neutral-400 hover:bg-white/[0.05] hover:text-white",
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* About this package */}
          <section id="overview" className="scroll-mt-28">
            <h2 className="font-heading text-2xl font-semibold text-white sm:text-3xl">
              About this package
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-neutral-300 sm:text-[15px]">
              {pkg.about}
            </p>
          </section>

          {/* What's Included — separate `package_menu_items` MongoDB collection */}
          <PackageMenuSection
            packageId={pkg.id}
            initialData={initialMenu}
            initialError={initialMenuError}
          />

          {/* Additional Information — modern 2×3 luxury card */}
          <section id="details" className="scroll-mt-28">
            <h2 className="font-heading text-2xl font-semibold text-white sm:text-3xl">
              Additional Information
            </h2>
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-neutral-950 via-neutral-950/95 to-red-950/15 p-5 shadow-[0_18px_45px_-24px_rgba(220,38,38,0.35)] sm:p-6">
              {additionalInfoRows.length > 0 ? (
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                  {additionalInfoRows.map((row) => {
                    const Icon = row.icon;
                    return (
                      <div
                        key={row.label}
                        className="group flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition-all duration-200 hover:border-red-500/35 hover:bg-white/[0.04]"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-red-500/25 bg-red-600/10 text-red-500 transition-colors group-hover:bg-red-600 group-hover:text-white">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <dt className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                            {row.label}
                          </dt>
                          <dd className="mt-0.5 text-sm font-semibold text-white">
                            {row.value}
                          </dd>
                        </div>
                      </div>
                    );
                  })}
                </dl>
              ) : (
                <p className="text-sm text-neutral-400">
                  Additional service details will be confirmed during booking.
                </p>
              )}

              {pkg.additionalInfo && (
                <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-neutral-400">
                  <span className="font-semibold text-red-400">Note:</span>{" "}
                  {pkg.additionalInfo}
                </p>
              )}
            </div>
          </section>

          {/* Your Catering Manager — name & email intentionally kept empty for future assignment */}
          <section id="caterer" className="scroll-mt-28 pb-6">
            <h2 className="font-heading text-2xl font-semibold text-white sm:text-3xl">
              Your Catering Manager
            </h2>
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-neutral-950 via-neutral-950/95 to-black p-5 shadow-[0_20px_50px_-24px_rgba(220,38,38,0.35)] sm:p-6">
              {/* Header */}
              <div className="flex flex-wrap items-center gap-4">
                {/* Initials instead of a stock photo — the API has no avatar
                    field, so any photo here would be a fabricated identity. */}
                <div
                  className="flex size-14 shrink-0 items-center justify-center rounded-full border border-red-500/40 bg-gradient-to-br from-red-600 to-red-800 shadow-[0_0_24px_-6px_rgba(220,38,38,0.85)]"
                  aria-hidden="true"
                >
                  <span className="font-heading text-xl font-semibold text-white">
                    {businessInitial || "F"}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-lg font-semibold text-white sm:text-xl">
                      {businessName || "Feastora Catering Partner"}
                    </h3>
                    {pkg.manager.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-neutral-400">
                    Managed by{" "}
                    <span
                      data-testid="manager-name"
                      className="font-medium text-neutral-300"
                    >
                      {managerName || "Awaiting assignment"}
                    </span>
                  </p>
                </div>
              </div>

              {/* 3 stat tiles */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3.5 text-center transition-colors hover:border-red-500/35">
                  <p className="font-heading text-xl font-semibold text-red-500">
                    {typeof pkg.manager.experienceYears === "number"
                      ? `${pkg.manager.experienceYears} yrs`
                      : "—"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-400">Experience</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3.5 text-center transition-colors hover:border-red-500/35">
                  <p className="font-heading text-xl font-semibold text-red-500">
                    {typeof pkg.manager.eventsServed === "number"
                      ? `${pkg.manager.eventsServed}+`
                      : "—"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-400">Events</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3.5 text-center transition-colors hover:border-red-500/35">
                  <p className="inline-flex items-center justify-center gap-1 font-heading text-xl font-semibold text-red-500">
                    {typeof pkg.manager.rating === "number" ? (
                      <>
                        {pkg.manager.rating.toFixed(1)}
                        <Star
                          className="h-4 w-4 fill-red-500 text-red-500"
                          aria-hidden="true"
                        />
                      </>
                    ) : (
                      "—"
                    )}
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-400">Rating</p>
                </div>
              </div>

              {/* Contact info row — email stays empty until dynamic assignment */}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-xs text-neutral-300">
                {pkg.manager.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
                    {pkg.manager.location}
                  </span>
                )}
                {pkg.manager.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
                    {pkg.manager.phone}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
                  <span
                    data-testid="manager-email"
                    className="min-w-[80px] text-neutral-400"
                    aria-label="Manager email not assigned yet"
                  >
                    {managerEmail || "Not assigned yet"}
                  </span>
                </span>
              </div>

              <div className="mt-5">
                {managerEmail ? (
                  <a
                    href={`mailto:${managerEmail}`}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-red-500/50 bg-red-600/10 px-5 text-xs font-semibold text-white transition-all duration-200 hover:bg-red-600 hover:text-white"
                  >
                    Contact manager
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex h-10 cursor-not-allowed items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-xs font-semibold text-neutral-400 opacity-75"
                  >
                    Contact manager
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right sticky booking / package details card */}
        <div className="order-1 lg:order-2 lg:col-span-4">
          <PackageBookingCard pkg={pkg} />
        </div>
      </div>
    </div>
  );
}
