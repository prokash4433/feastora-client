import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catering Package Details",
};

/**
 * Catering Package Details — placeholder page (skeleton only).
 *
 * Complete package view: images, category, price per person, minimum guests, full menu item list, catering manager information and the Book This Package action.
 *
 * Requirements: FR-040, FR-041
 * Planned in: Stage 3 (see feastora-docs/development-roadmap.md).
 */
export default function PackageDetailsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 3 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">
        Catering Package Details
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Complete package view: images, category, price per person, minimum guests, full
        menu item list, catering manager information and the Book This Package action.
        This placeholder is replaced by the real implementation in Stage 3.
      </p>
    </main>
  );
}
