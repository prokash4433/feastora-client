"use client";

import { ArrowUpDown } from "lucide-react";
import type { PackageSort } from "@/services/package.service";

/**
 * Sort dropdown for price ordering (FR-033): Low→High and High→Low, plus
 * the default (newest first) so the user can return to the original order.
 * The selection is forwarded to the backend query (CH-1).
 */
const SORT_OPTIONS: { value: PackageSort; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export function PackageSort({
  value,
  onChange,
}: {
  value: PackageSort;
  onChange: (sort: PackageSort) => void;
}) {
  return (
    <div className="relative w-full sm:w-56">
      <ArrowUpDown
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500"
        aria-hidden="true"
      />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as PackageSort)}
        aria-label="Sort packages"
        className="h-11 w-full appearance-none rounded-lg border border-white/10 bg-neutral-950/70 pl-10 pr-9 text-sm text-white outline-none transition-colors focus:border-red-500 focus:ring-1 focus:ring-red-500"
      >
        {SORT_OPTIONS.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-neutral-950 text-white"
          >
            {option.label}
          </option>
        ))}
      </select>
      <span
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500"
        aria-hidden="true"
      >
        ▾
      </span>
    </div>
  );
}
