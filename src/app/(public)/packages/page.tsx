import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Catering Packages",
};

/**
 * All Catering Packages — placeholder page (skeleton only).
 *
 * Responsive grid of catering packages with backend-driven search, category and price filters, price sorting, total count, pagination and clear-filters.
 *
 * Requirements: FR-030, FR-031, FR-032, FR-033, FR-034, CH-1
 * Planned in: Stage 3 (see feastora-docs/development-roadmap.md).
 */
export default function AllCateringPackagesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 3 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">All Catering Packages</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Responsive grid of catering packages with backend-driven search, category and
        price filters, price sorting, total count, pagination and clear-filters. This
        placeholder is replaced by the real implementation in Stage 3.
      </p>
    </main>
  );
}
