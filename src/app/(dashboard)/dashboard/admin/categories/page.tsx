import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage Catering Categories",
};

/**
 * Manage Catering Categories — placeholder page (skeleton only).
 *
 * Full CRUD for catering categories with name, description and image or icon.
 *
 * Requirements: FR-074
 * Planned in: Stage 2 (see feastora-docs/development-roadmap.md).
 */
export default function AdminCategoriesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 2 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">
        Manage Catering Categories
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Full CRUD for catering categories with name, description and image or icon. This
        placeholder is replaced by the real implementation in Stage 2.
      </p>
    </main>
  );
}
