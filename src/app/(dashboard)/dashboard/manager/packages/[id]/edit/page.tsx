import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit Package",
};

/**
 * Edit Package — placeholder page (skeleton only).
 *
 * Edit package information, pricing, images and menu items, including adding or removing individual menu items.
 *
 * Requirements: FR-063
 * Planned in: Stage 3 (see feastora-docs/development-roadmap.md).
 */
export default function ManagerEditPackagePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 3 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Edit Package</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Edit package information, pricing, images and menu items, including adding or
        removing individual menu items. This placeholder is replaced by the real
        implementation in Stage 3.
      </p>
    </main>
  );
}
