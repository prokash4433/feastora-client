import type { Metadata } from "next";
import { Suspense } from "react";
import { PackagesBrowser } from "@/components/packages/PackagesBrowser";
import {
  parsePackageUrlState,
  serializePackageUrlState,
  toApiListParams,
} from "@/lib/package-query";
import {
  fetchPackageFacetsServer,
  fetchPackagesServer,
} from "@/services/package.server";

export const metadata: Metadata = {
  title: "All Catering Packages",
  description:
    "Browse every published catering package — search by name, filter by category, serving style, availability and price, sort results and view full menus.",
};

function PackagesBrowserSkeleton() {
  return (
    <div aria-hidden="true" className="mt-8 animate-pulse">
      {/* Toolbar skeleton */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="h-11 flex-1 rounded-xl bg-neutral-900/90" />
        <div className="h-11 w-full rounded-xl bg-neutral-900/90 sm:w-60" />
      </div>
      <div className="mt-5 h-4 w-44 rounded bg-neutral-900" />
      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Sidebar skeleton */}
        <div className="hidden h-[540px] w-72 shrink-0 rounded-2xl border border-white/10 bg-neutral-950/80 lg:block" />
        {/* Grid skeleton */}
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-white/10 bg-neutral-950/80"
            >
              <div className="aspect-[4/3] bg-neutral-900" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-3/4 rounded bg-neutral-800" />
                <div className="h-3 w-full rounded bg-neutral-900" />
                <div className="h-3 w-5/6 rounded bg-neutral-900" />
                <div className="h-10 w-full rounded-xl bg-neutral-900" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Server Component loader that reads `searchParams` and fetches live MongoDB
 * data via the Express API in parallel. Wrapped in `<Suspense>` so the page
 * header stays in the instant static shell (Next 16 Cache Components).
 */
async function PackagesDataLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const state = parsePackageUrlState(resolved);
  const initialQueryKey = serializePackageUrlState(state);

  const [packagesSettled, facetsSettled] = await Promise.allSettled([
    fetchPackagesServer(toApiListParams(state)),
    fetchPackageFacetsServer(),
  ]);

  const initialData =
    packagesSettled.status === "fulfilled" ? packagesSettled.value : null;
  const initialError =
    packagesSettled.status === "rejected"
      ? packagesSettled.reason instanceof Error
        ? packagesSettled.reason.message
        : "We couldn't load the packages right now."
      : null;
  const initialFacets =
    facetsSettled.status === "fulfilled" ? facetsSettled.value : null;

  return (
    <PackagesBrowser
      initialQueryKey={initialQueryKey}
      initialData={initialData}
      initialError={initialError}
      initialFacets={initialFacets}
    />
  );
}

/**
 * All Catering Packages (FR-030–FR-034, CH-1).
 *
 * Initial catalogue rows and sidebar facets load on the server from MongoDB
 * through the Express API; client-side filter/search/sort/page changes stay
 * URL-driven and query the same Express API endpoints directly.
 */
export default function AllCateringPackagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <main className="flex-1 bg-black">
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <header className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-red-500">
            Catering Services
          </p>
          <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            All Catering Packages
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            Explore every published package — search by name, filter by category,
            serving style, availability and price, and open any package for the full
            menu.
          </p>
        </header>

        <Suspense fallback={<PackagesBrowserSkeleton />}>
          <PackagesDataLoader searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
