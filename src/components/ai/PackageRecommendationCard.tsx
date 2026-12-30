"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChefHat, TriangleAlert, Users } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { cn } from "@/lib/utils";
import type { RecommendedPackage } from "@/types/ai";

/** Menu chips printed before the "+N more" overflow pill. */
const MAX_MENU_CHIPS = 5;

interface PackageRecommendationCardProps {
  pkg: RecommendedPackage;
}

/**
 * Recommendation card rendered inside a chat bubble (FR-091, FR-092).
 *
 * Every value arrives from the API already re-read and re-priced from
 * MongoDB — the browser never computes a total, never invents a menu item
 * and never shows a package the detail page would 404 on. Links to the
 * full detail page at `/packages/[id]` so the customer can continue into
 * the normal booking flow.
 */
export function PackageRecommendationCard({ pkg }: PackageRecommendationCardProps) {
  const overBudget = pkg.withinBudget === false;
  const withinBudget = pkg.withinBudget === true;
  const menuChips = pkg.menuSummary.slice(0, MAX_MENU_CHIPS);
  const menuOverflow = pkg.menuItemCount - menuChips.length;

  return (
    <article className="group relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-b from-neutral-950 to-black shadow-[0_10px_26px_-18px_rgba(0,0,0,0.9)] transition-all duration-300 hover:border-red-500/60 hover:shadow-[0_16px_34px_-18px_rgba(220,38,38,0.5)]">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-70"
      />

      <div className="relative h-24 overflow-hidden bg-neutral-900">
        {pkg.image ? (
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            sizes="(max-width: 640px) 100vw, 320px"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ChefHat className="h-8 w-8 text-neutral-700" aria-hidden="true" />
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
        />
        <span className="absolute left-3 top-3 rounded-full border border-red-500/40 bg-black/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-red-400 backdrop-blur-md">
          {pkg.category}
        </span>
      </div>

      <div className="p-3.5">
        <h4 className="font-heading text-sm font-semibold leading-snug text-white">
          {pkg.name}
        </h4>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-400">
          {pkg.description}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
          <span className="font-heading text-base font-semibold text-white">
            <span className="text-red-500">৳</span>
            {pkg.pricePerPerson.toLocaleString("en-US")}
            <span className="ml-1 font-sans text-[11px] font-normal text-neutral-400">
              / person
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-neutral-400">
            <Users className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
            Min {pkg.minGuestCount}
          </span>
        </div>

        {/* Server-computed cost vs budget — shown only when both numbers exist. */}
        {pkg.estimatedTotal !== undefined && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-neutral-300">
              Est. ৳{pkg.estimatedTotal.toLocaleString("en-US")}
              {pkg.guestCount !== undefined && ` for ${pkg.guestCount} guests`}
            </span>
            {withinBudget && (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-300">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Within budget
              </span>
            )}
            {overBudget && (
              <span className="inline-flex items-center gap-1 rounded-md border border-red-500/50 bg-red-500/10 px-2 py-1 text-[11px] font-medium text-red-300">
                <TriangleAlert className="h-3 w-3" aria-hidden="true" />৳
                {pkg.budgetDifference?.toLocaleString("en-US")} over budget
              </span>
            )}
          </div>
        )}

        {menuChips.length > 0 && (
          <div className="mt-2.5 border-t border-white/[0.07] pt-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
              Included
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {menuChips.map((item) => (
                <span
                  key={item}
                  className="rounded-md bg-white/[0.05] px-1.5 py-1 text-[11px] text-neutral-300"
                >
                  {item}
                </span>
              ))}
              {menuOverflow > 0 && (
                <span className="rounded-md bg-white/[0.05] px-1.5 py-1 text-[11px] text-neutral-500">
                  +{menuOverflow} more
                </span>
              )}
            </div>
          </div>
        )}

        <Button
          asChild
          className={cn(
            "group/btn mt-3 h-9 w-full rounded-lg bg-red-600 text-xs font-semibold text-white",
            "shadow-[0_10px_22px_-14px_rgba(220,38,38,0.9)] transition-all duration-300 hover:bg-red-700",
          )}
        >
          <Link
            href={`/packages/${pkg.id}`}
            className="flex items-center justify-center gap-1.5"
          >
            View Package Details
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </Link>
        </Button>
      </div>
    </article>
  );
}
