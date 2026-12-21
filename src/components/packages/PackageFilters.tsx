"use client";

import { useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import type { PackageFacets } from "@/types/package";

/**
 * Filter sidebar for the All Packages page (FR-032, FR-034, CH-1):
 * catering categories with their package counts (multi-select), a price
 * range with an Apply button, and Clear All.
 *
 * Category toggles apply immediately; the price inputs commit on Apply
 * (or Enter) so typing min/max doesn't fire a request per keystroke.
 * Everything is forwarded to the backend as query params — no client-side
 * filtering. On mobile the sidebar collapses behind a toggle button.
 *
 * The reference design also shows Serving Style and Availability sections;
 * neither exists in the data model or requirements, so they are omitted
 * (see feastora-docs/requirements.md OPEN items).
 */

export interface AppliedFilters {
  categories: string[];
  minPrice?: number;
  maxPrice?: number;
}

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

  // Sync inputs when the URL changes elsewhere (clear filters,
  // back/forward) — render-time adjustment of state derived from props.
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

  const hasAny =
    applied.categories.length > 0 ||
    applied.minPrice !== undefined ||
    applied.maxPrice !== undefined;

  // Both the mobile panel and the desktop sidebar exist in the DOM (only
  // one is visible per breakpoint), so each copy gets its own id prefix to
  // keep `aria-labelledby` references unique.
  const renderBody = (scope: string) => (
    <div className="space-y-6">
      {/* Category (FR-032) */}
      <section aria-labelledby={`${scope}-category`}>
        <h3
          id={`${scope}-category`}
          className="font-heading text-base font-semibold text-white"
        >
          Category
        </h3>
        <ul className="mt-3 space-y-1.5">
          {(facets?.categories ?? []).map((category) => {
            const checked = applied.categories.includes(category.slug);
            return (
              <li key={category.slug}>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-neutral-300 transition-colors hover:bg-white/5 hover:text-white">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(category.slug)}
                    className="size-4 shrink-0 accent-red-600"
                  />
                  <span className="flex-1">{category.name}</span>
                  <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-xs text-neutral-500">
                    {category.count}
                  </span>
                </label>
              </li>
            );
          })}
          {!facets && (
            <li
              className="h-5 w-2/3 animate-pulse rounded bg-neutral-900"
              aria-hidden="true"
            />
          )}
        </ul>
      </section>

      {/* Price range (FR-032) */}
      <section aria-labelledby={`${scope}-price`}>
        <h3
          id={`${scope}-price`}
          className="font-heading text-base font-semibold text-white"
        >
          Price Range
          <span className="ml-1.5 text-xs font-normal text-neutral-500">
            (৳ / person)
          </span>
        </h3>
        <div className="mt-3 flex items-center gap-2">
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
            className="h-10 w-full min-w-0 rounded-lg border border-white/10 bg-neutral-950/70 px-3 text-sm text-white placeholder:text-neutral-600 outline-none transition-colors focus:border-red-500 focus:ring-1 focus:ring-red-500"
          />
          <span className="text-neutral-600" aria-hidden="true">
            –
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
            className="h-10 w-full min-w-0 rounded-lg border border-white/10 bg-neutral-950/70 px-3 text-sm text-white placeholder:text-neutral-600 outline-none transition-colors focus:border-red-500 focus:ring-1 focus:ring-red-500"
          />
        </div>
        <button
          type="button"
          onClick={applyPrice}
          className="mt-3 h-9 w-full rounded-lg border border-red-600 text-sm font-semibold text-red-500 transition-colors hover:bg-red-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          Apply
        </button>
      </section>

      {/* Clear all (FR-034) */}
      <button
        type="button"
        onClick={onClear}
        disabled={!hasAny}
        className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/10 text-sm font-medium text-neutral-300 transition-colors hover:border-red-600/60 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:pointer-events-none disabled:opacity-40"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Clear All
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
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-neutral-950/70 text-sm font-semibold text-white transition-colors hover:border-red-600/60"
        >
          <SlidersHorizontal className="h-4 w-4 text-red-500" aria-hidden="true" />
          {open ? "Hide Filters" : "Filters"}
          {hasAny && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs text-white">
              {applied.categories.length +
                (applied.minPrice !== undefined ? 1 : 0) +
                (applied.maxPrice !== undefined ? 1 : 0)}
            </span>
          )}
        </button>
        {open && (
          <div
            id="package-filters"
            className="mt-4 rounded-xl border border-white/10 bg-neutral-950/70 p-5"
          >
            {renderBody("mobile")}
          </div>
        )}
      </div>

      {/* Desktop: sticky sidebar */}
      <aside
        aria-label="Package filters"
        className="hidden w-full shrink-0 rounded-xl border border-white/10 bg-neutral-950/70 p-5 lg:sticky lg:top-20 lg:block"
      >
        <div className="mb-5 flex items-center gap-2 border-b border-white/10 pb-4">
          <SlidersHorizontal className="h-4 w-4 text-red-500" aria-hidden="true" />
          <h2 className="font-heading text-base font-semibold text-white">Filters</h2>
        </div>
        {renderBody("desktop")}
      </aside>
    </>
  );
}
