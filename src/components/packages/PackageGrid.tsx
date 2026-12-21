import { PackageCard } from "./PackageCard";
import { EmptyState } from "@/components/shared/EmptyState";
import type { PackageListItem } from "@/types/package";

/**
 * Responsive package grid (FR-030): 1 column on phones, 2 on tablets,
 * 3 on desktops — the 3×3 page of the reference design. While loading it
 * renders skeleton cards (FR-100); when the query returns nothing it
 * renders the empty state with a clear-filters recovery action (FR-034,
 * ui-ux-design.md §Empty).
 */

function CardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-neutral-950/80">
      <div className="aspect-[4/3] bg-neutral-900" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 rounded bg-neutral-800" />
        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-neutral-900" />
          <div className="h-3 w-5/6 rounded bg-neutral-900" />
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className="h-6 w-24 rounded bg-neutral-800" />
          <div className="h-6 w-16 rounded-full bg-neutral-900" />
        </div>
        <div className="h-10 w-full rounded-xl bg-neutral-900" />
      </div>
    </div>
  );
}

export function PackageGrid({
  items,
  loading,
  hasFilters,
  onClearFilters,
}: {
  items: PackageListItem[];
  loading: boolean;
  /** True when any search/filter/sort is applied — the empty state offers recovery. */
  hasFilters: boolean;
  onClearFilters: () => void;
}) {
  if (loading) {
    return (
      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <CardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="No packages found"
        description={
          hasFilters
            ? "No packages match your current search and filters. Try widening the price range or clearing the filters."
            : "No catering packages are published yet — check back soon."
        }
        action={
          hasFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-1 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              Clear filters
            </button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((pkg) => (
        <PackageCard key={pkg.id} pkg={pkg} />
      ))}
    </div>
  );
}
