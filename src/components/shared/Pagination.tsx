"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Numbered pagination driven by backend pagination metadata (FR-034,
 * CH-1): first/last page, a small neighbourhood around the current one,
 * and ellipses for the gaps — one row on every viewport. Emits the
 * requested page; the caller re-queries the backend.
 */
export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  /** Page numbers plus "…" gaps, e.g. [1, 2, "…", 4, 5, 6, "…", 10]. */
  const wanted = [
    ...new Set(
      [1, 2, page - 1, page, page + 1, totalPages - 1, totalPages].filter(
        (candidate) => candidate >= 1 && candidate <= totalPages,
      ),
    ),
  ].sort((a, b) => a - b);

  const entries: (number | "…")[] = [];
  let previous = 0;
  for (const candidate of wanted) {
    if (previous && candidate - previous > 1) entries.push("…");
    entries.push(candidate);
    previous = candidate;
  }

  const go = (next: number) => {
    if (next >= 1 && next <= totalPages && next !== page) onChange(next);
  };

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex items-center justify-center gap-1.5"
    >
      <button
        type="button"
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="flex size-10 items-center justify-center rounded-lg border border-white/10 text-neutral-300 transition-colors hover:border-red-600/60 hover:text-red-500 disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {entries.map((entry, index) =>
        entry === "…" ? (
          <span
            key={`gap-${index}`}
            className="px-1 text-sm text-neutral-600"
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            onClick={() => go(entry)}
            aria-current={entry === page ? "page" : undefined}
            aria-label={`Page ${entry}`}
            className={cn(
              "flex size-10 items-center justify-center rounded-lg border text-sm font-medium transition-colors",
              entry === page
                ? "border-red-600 bg-red-600 text-white"
                : "border-white/10 text-neutral-300 hover:border-red-600/60 hover:text-red-500",
            )}
          >
            {entry}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => go(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="flex size-10 items-center justify-center rounded-lg border border-white/10 text-neutral-300 transition-colors hover:border-red-600/60 hover:text-red-500 disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
