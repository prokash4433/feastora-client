import type { Metadata } from "next";
import { Suspense } from "react";
import { PackagesBrowser } from "@/components/packages/PackagesBrowser";

export const metadata: Metadata = {
  title: "All Catering Packages",
  description:
    "Browse every published catering package — search by name, filter by category and price, sort by price and view full menus.",
};

/**
 * All Catering Packages (FR-030–FR-034, CH-1).
 *
 * The server shell owns the metadata; `PackagesBrowser` drives the grid
 * entirely from URL query params so every view is linkable and
 * back/forward friendly. It is wrapped in `Suspense` because
 * `useSearchParams` must stay out of the prerendered static shell
 * (next/dist/docs/messages/blocking-prerender-client-hook.md).
 */
export default function AllCateringPackagesPage() {
  return (
    <main className="flex-1 bg-black">
      <Suspense fallback={<div className="min-h-[60vh]" aria-hidden="true" />}>
        <PackagesBrowser />
      </Suspense>
    </main>
  );
}
