import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Package",
};

/**
 * Create Package — placeholder page (skeleton only).
 *
 * Package creation form including inline menu item creation: name, image, description and food category per item.
 *
 * Requirements: FR-061, FR-062
 * Planned in: Stage 3 (see feastora-docs/development-roadmap.md).
 */
export default function ManagerCreatePackagePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 3 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Create Package</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Package creation form including inline menu item creation: name, image,
        description and food category per item. This placeholder is replaced by the real
        implementation in Stage 3.
      </p>
    </main>
  );
}
