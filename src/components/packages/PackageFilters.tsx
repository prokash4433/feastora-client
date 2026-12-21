"use client";

import { useState } from "react";
import {
  Box,
  Check,
  CheckCircle2,
  ChefHat,
  Flame,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Tag,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { PackageFacets, ServingStyle } from "@/types/package";

export interface AppliedFilters {
  categories: string[];
  servingStyles: ServingStyle[];
  availableOnly: boolean;
  minPrice?: number;
  maxPrice?: number;
}

const SERVING_STYLE_ICONS: Record<ServingStyle, typeof UtensilsCrossed> = {
  Buffet: UtensilsCrossed,
  Plated: ChefHat,
  "Live Station": Flame,
  "Box Meal": Box,
};

export function PackageFilters({
  facets,
  applied,
  onChange,
  onClear,
}: {
  facets: PackageFacets | null;
  applied: AppliedFilters;
  onChange: (next: AppliedFilters) => void;
  onClear: () => void;
}) {
  const [minInput, setMinInput] = useState(
    applied.minPrice !== undefined ? String(applied.minPrice) : "",
  );
  const [maxInput, setMaxInput] = useState(
    applied.maxPrice !== undefined ? String(applied.maxPrice) : "",
  );
  const [prevPrices, setPrevPrices] = useState<[number | undefined, number | undefined]>([
    applied.minPrice,
    applied.maxPrice,
  ]);
  const [open, setOpen] = useState(false);

  if (prevPrices[0] !== applied.minPrice || prevPrices[1] !== applied.maxPrice) {
    setPrevPrices([applied.minPrice, applied.maxPrice]);
    setMinInput(applied.minPrice !== undefined ? String(applied.minPrice) : "");
    setMaxInput(applied.maxPrice !== undefined ? String(applied.maxPrice) : "");
  }

  const toggleCategory = (slug: string) => {
    const categories = applied.categories.includes(slug)
      ? applied.categories.filter((entry) => entry !== slug)
      : [...applied.categories, slug];
    onChange({ ...applied, categories });
  };

  const toggleServingStyle = (style: ServingStyle) => {
    const servingStyles = applied.servingStyles.includes(style)
      ? applied.servingStyles.filter((entry) => entry !== style)
      : [...applied.servingStyles, style];
    onChange({ ...applied, servingStyles });
  };

  const toggleAvailableOnly = () => {
    onChange({ ...applied, availableOnly: !applied.availableOnly });
  };

  const applyPrice = () => {
    const min = minInput.trim() === "" ? undefined : Number(minInput);
    const max = maxInput.trim() === "" ? undefined : Number(maxInput);

    if (
      (min !== undefined && !Number.isFinite(min)) ||
      (max !== undefined && !Number.isFinite(max))
    ) {
      return;
    }
    if (min !== undefined && min < 0) return;
    if (max !== undefined && max < 0) return;
    if (min !== undefined && max !== undefined && min > max) return;

    onChange({ ...applied, minPrice: min, maxPrice: max });
  };

  const activeCount =
    applied.categories.length +
    applied.servingStyles.length +
    (applied.availableOnly ? 1 : 0) +
    (applied.minPrice !== undefined ? 1 : 0) +
    (applied.maxPrice !== undefined ? 1 : 0);

  const hasAny = activeCount > 0;
  const categories = facets?.categories ?? [];
  const servingStyles = facets?.servingStyles ?? [];

  const renderBody = (scope: string) => (
    <div className="space-y-6">
      {/* Availability — Available Only toggle */}
      <section aria-labelledby={`${scope}-availability`}>
        <div className="mb-3 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-red-500" aria-hidden="true" />
          <h3
            id={`${scope}-availability`}
            className="font-heading text-sm font-semibold tracking-wide text-white"
          >
            Availability
          </h3>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={applied.availableOnly}
          onClick={toggleAvailableOnly}
          className={cn(
            "group flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
            applied.availableOnly
              ? "border-red-500/60 bg-gradient-to-r from-red-600/20 to-red-950/30 text-white shadow-[0_0_24px_-12px_rgba(220,38,38,0.65)]"
              : "border-white/10 bg-white/[0.02] text-neutral-300 hover:border-red-500/35 hover:bg-white/[0.05] hover:text-white",
          )}
        >
          <span className="flex items-center gap-2.5 text-sm font-medium">
            Available Only
            {typeof facets?.availableCount === "number" && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors",
                  applied.availableOnly
                    ? "bg-red-600 text-white"
                    : "bg-white/[0.07] text-neutral-400 group-hover:text-neutral-200",
                )}
              >
                {facets.availableCount}
              </span>
            )}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200",
              applied.availableOnly
                ? "border-red-400/70 bg-red-600"
                : "border-white/15 bg-neutral-800",
            )}
          >
            <span
              className={cn(
                "inline-block size-3.5 rounded-full bg-white shadow-sm transition-transform duration-200",
                applied.availableOnly ? "translate-x-[18px]" : "translate-x-[3px]",
              )}
            />
          </span>
        </button>
      </section>

      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Catering Categories — loaded dynamically from MongoDB facets */}
      <section aria-labelledby={`${scope}-category`}>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-red-500" aria-hidden="true" />
            <h3
              id={`${scope}-category`}
              className="font-heading text-sm font-semibold tracking-wide text-white"
            >
              Catering Categories
            </h3>
          </div>
          {applied.categories.length > 0 && (
            <span className="rounded-full bg-red-600/20 px-2 py-0.5 text-[11px] font-semibold text-red-400">
              {applied.categories.length}
            </span>
          )}
        </div>
        <ul className="space-y-1.5">
          {categories.map((category) => {
            const checked = applied.categories.includes(category.slug);
            return (
              <li key={category.slug}>
                <label
                  className={cn(
                    "group flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition-all duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-red-500",
                    checked
                      ? "border-red-500/55 bg-gradient-to-r from-red-600/20 to-red-950/25 text-white shadow-[0_0_20px_-12px_rgba(220,38,38,0.6)]"
                      : "border-white/[0.06] bg-white/[0.02] text-neutral-300 hover:border-red-500/35 hover:bg-white/[0.05] hover:text-white",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(category.slug)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-all duration-200",
                      checked
                        ? "border-red-500 bg-red-600 text-white shadow-[0_0_10px_-2px_rgba(220,38,38,0.8)]"
                        : "border-white/20 bg-black/60 group-hover:border-red-400/60",
                    )}
                  >
                    {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="flex-1 truncate font-medium">{category.name}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-colors",
                      checked
                        ? "bg-red-600 text-white"
                        : "bg-white/[0.06] text-neutral-400 group-hover:bg-white/10 group-hover:text-neutral-200",
                    )}
                  >
                    {category.count}
                  </span>
                </label>
              </li>
            );
          })}
          {!facets &&
            Array.from({ length: 5 }, (_, index) => (
              <li
                key={index}
                className="h-10 animate-pulse rounded-xl border border-white/5 bg-white/[0.03]"
                aria-hidden="true"
              />
            ))}
          {facets && categories.length === 0 && (
            <li className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-xs text-neutral-500">
              No categories available right now.
            </li>
          )}
        </ul>
      </section>

      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Serving Styles — loaded dynamically from MongoDB facets */}
      <section aria-labelledby={`${scope}-serving-style`}>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-red-500" aria-hidden="true" />
            <h3
              id={`${scope}-serving-style`}
              className="font-heading text-sm font-semibold tracking-wide text-white"
            >
              Serving Styles
            </h3>
          </div>
          {applied.servingStyles.length > 0 && (
            <span className="rounded-full bg-red-600/20 px-2 py-0.5 text-[11px] font-semibold text-red-400">
              {applied.servingStyles.length}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {servingStyles.map((style) => {
            const active = applied.servingStyles.includes(style.value);
            const Icon = SERVING_STYLE_ICONS[style.value] ?? UtensilsCrossed;
            return (
              <button
                key={style.value}
                type="button"
                aria-pressed={active}
                onClick={() => toggleServingStyle(style.value)}
                className={cn(
                  "group flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 motion-reduce:transform-none",
                  active
                    ? "border-red-500/70 bg-gradient-to-br from-red-600/25 via-red-700/15 to-neutral-950 text-white shadow-[0_10px_24px_-14px_rgba(220,38,38,0.8)]"
                    : "border-white/[0.08] bg-white/[0.02] text-neutral-300 hover:border-red-500/40 hover:bg-white/[0.05] hover:text-white",
                )}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-lg transition-colors",
                      active
                        ? "bg-red-600 text-white"
                        : "bg-white/[0.06] text-red-400 group-hover:bg-red-600/20",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums transition-colors",
                      active
                        ? "bg-red-500/25 text-red-200"
                        : "bg-white/[0.06] text-neutral-400",
                    )}
                  >
                    {style.count}
                  </span>
                </div>
                <span className="text-xs font-semibold leading-tight">{style.label}</span>
              </button>
            );
          })}
          {!facets &&
            Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-[74px] animate-pulse rounded-xl border border-white/5 bg-white/[0.03]"
                aria-hidden="true"
              />
            ))}
          {facets && servingStyles.length === 0 && (
            <p className="col-span-2 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-xs text-neutral-500">
              No serving styles available yet.
            </p>
          )}
        </div>
      </section>

      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Price range (FR-032) */}
      <section aria-labelledby={`${scope}-price`}>
        <div className="mb-3 flex items-center gap-2">
          <Wallet className="h-4 w-4 text-red-500" aria-hidden="true" />
          <h3
            id={`${scope}-price`}
            className="font-heading text-sm font-semibold tracking-wide text-white"
          >
            Price Range
          </h3>
          <span className="text-[11px] font-medium text-neutral-400">(৳ / person)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-red-500"
              aria-hidden="true"
            >
              ৳
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={minInput}
              onChange={(event) => setMinInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applyPrice();
                }
              }}
              placeholder={
                facets?.priceRange.min !== null && facets
                  ? String(facets.priceRange.min)
                  : "Min"
              }
              aria-label="Minimum price per person"
              className="h-10 w-full min-w-0 rounded-xl border border-white/10 bg-black/70 pl-6 pr-2.5 text-sm text-white placeholder:text-neutral-600 outline-none transition-all duration-200 focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
            />
          </div>
          <span className="text-neutral-600" aria-hidden="true">
            –
          </span>
          <div className="relative flex-1">
            <span
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-red-500"
              aria-hidden="true"
            >
              ৳
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={maxInput}
              onChange={(event) => setMaxInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applyPrice();
                }
              }}
              placeholder={
                facets?.priceRange.max !== null && facets
                  ? String(facets.priceRange.max)
                  : "Max"
              }
              aria-label="Maximum price per person"
              className="h-10 w-full min-w-0 rounded-xl border border-white/10 bg-black/70 pl-6 pr-2.5 text-sm text-white placeholder:text-neutral-600 outline-none transition-all duration-200 focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={applyPrice}
          className="mt-3 h-10 w-full rounded-xl bg-red-600 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(220,38,38,0.8)] transition-all duration-200 hover:bg-red-700 hover:shadow-[0_14px_28px_-12px_rgba(220,38,38,0.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          Apply Price
        </button>
      </section>

      {/* Clear all (FR-034) */}
      <button
        type="button"
        onClick={onClear}
        disabled={!hasAny}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] text-sm font-medium text-neutral-300 transition-all duration-200 hover:border-red-500/60 hover:bg-red-600/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:pointer-events-none disabled:opacity-40"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Clear All Filters
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile: collapsible panel */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="package-filters"
          className={cn(
            "flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all duration-200",
            open
              ? "border-red-500/60 bg-red-600/15 text-white"
              : "border-white/10 bg-neutral-950/90 text-white hover:border-red-500/50",
          )}
        >
          <SlidersHorizontal className="h-4 w-4 text-red-500" aria-hidden="true" />
          {open ? "Hide Filters" : "Filters"}
          {hasAny && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs text-white">
              {activeCount}
            </span>
          )}
        </button>
        {open && (
          <div
            id="package-filters"
            className="mt-3 rounded-2xl border border-red-500/20 bg-neutral-950/95 p-5 shadow-[0_20px_50px_-20px_rgba(220,38,38,0.35)] backdrop-blur-md"
          >
            {renderBody("mobile")}
          </div>
        )}
      </div>

      {/* Desktop: sticky sidebar */}
      <aside
        aria-label="Package filters"
        className="hidden w-full shrink-0 rounded-2xl border border-white/10 bg-gradient-to-b from-neutral-950 via-neutral-950/95 to-black/95 p-5 shadow-[0_20px_55px_-28px_rgba(220,38,38,0.45)] backdrop-blur-md lg:sticky lg:top-24 lg:block"
      >
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg border border-red-500/30 bg-red-600/15">
              <SlidersHorizontal className="h-4 w-4 text-red-500" aria-hidden="true" />
            </span>
            <h2 className="font-heading text-base font-semibold tracking-wide text-white">
              Refine Results
            </h2>
          </div>
          {hasAny && (
            <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {activeCount} active
            </span>
          )}
        </div>
        {renderBody("desktop")}
      </aside>
    </>
  );
}
