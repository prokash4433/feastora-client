"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { PackageFilters, type AppliedFilters } from "./PackageFilters";
import { PackageGrid } from "./PackageGrid";
import { PackageSearch } from "./PackageSearch";
import { PackageSort } from "./PackageSort";
import { Pagination } from "@/components/shared/Pagination";
import { ErrorState } from "@/components/shared/ErrorState";
import { ApiError } from "@/lib/api-client";
import {
  hasActivePackageFilters,
  parsePackageUrlState,
  serializePackageUrlState,
  toApiListParams,
  type PackageUrlState,
} from "@/lib/package-query";
import {
  getPackageFacets,
  listPackages,
  type PackageListResult,
} from "@/services/package.service";
import type { PackageFacets, PackageListItem } from "@/types/package";
import type { PaginationMeta } from "@/types/api";

/**
 * Interactive body of the All Catering Packages page (FR-030–FR-034).
 *
 * Initial catalogue items and facets are fetched on the server from MongoDB
 * via the Express API and handed in as props — zero static data and zero
 * blank flash on first load. Every subsequent control change serialises into
 * the URL query string and issues a single backend query (CH-1).
 */
export function PackagesBrowser({
  initialQueryKey,
  initialData,
  initialError,
  initialFacets,
}: {
  initialQueryKey: string;
  initialData: PackageListResult | null;
  initialError: string | null;
  initialFacets: PackageFacets | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [facets, setFacets] = useState<PackageFacets | null>(initialFacets);
  const [result, setResult] = useState<{
    key: string;
    items: PackageListItem[];
    meta: PaginationMeta | null;
    error: string | null;
  }>(() => ({
    key: `${initialQueryKey}#0`,
    items: initialData?.items ?? [],
    meta: initialData?.meta ?? null,
    error: initialError,
  }));
  const [attempt, setAttempt] = useState(0);

  const queryString = searchParams.toString();
  const state = useMemo(
    () => parsePackageUrlState(new URLSearchParams(queryString)),
    [queryString],
  );
  const urlKey = useMemo(() => serializePackageUrlState(state), [state]);
  const queryKey = `${urlKey}#${attempt}`;
  const requestSeq = useRef(0);
  // Skip refetching the exact payload already delivered by the server render.
  const hydratedKeyRef = useRef<string | null>(`${initialQueryKey}#0`);

  const navigate = useCallback(
    (next: PackageUrlState) => {
      router.replace(`${pathname}${serializePackageUrlState(next)}`, { scroll: false });
    },
    [router, pathname],
  );

  // If the initial SSR facets request failed, fetch facets on the client (and on retry).
  useEffect(() => {
    if (facets && attempt === 0) return;
    const controller = new AbortController();
    getPackageFacets(controller.signal)
      .then(setFacets)
      .catch(() => {
        /* sidebar degrades cleanly; main error state reports API downtime */
      });
    return () => controller.abort();
  }, [facets, attempt]);

  // One backend query per URL state (CH-1). Skips the initial key already hydrated via SSR.
  useEffect(() => {
    if (hydratedKeyRef.current === queryKey) {
      hydratedKeyRef.current = null;
      return;
    }

    const seq = ++requestSeq.current;
    const controller = new AbortController();
    const params = parsePackageUrlState(new URLSearchParams(urlKey));

    listPackages(toApiListParams(params), controller.signal)
      .then((page) => {
        if (seq !== requestSeq.current || controller.signal.aborted) return;
        setResult({ key: queryKey, items: page.items, meta: page.meta, error: null });
      })
      .catch((cause: unknown) => {
        if (seq !== requestSeq.current || controller.signal.aborted) return;
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setResult({
          key: queryKey,
          items: [],
          meta: null,
          error:
            cause instanceof ApiError ? cause.message : "We couldn't load the packages.",
        });
      });

    return () => controller.abort();
  }, [urlKey, queryKey]);

  const loading = result.key !== queryKey;
  const error = loading ? null : result.error;
  const items = loading ? [] : result.items;
  const meta = loading ? null : result.meta;

  const applyFilters = (filters: AppliedFilters) => {
    navigate({
      ...state,
      categories: filters.categories,
      servingStyles: filters.servingStyles,
      availableOnly: filters.availableOnly,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      page: 1,
    });
  };

  const clearFilters = () => {
    navigate({
      q: "",
      categories: [],
      servingStyles: [],
      availableOnly: false,
      sort: "newest",
      page: 1,
    });
  };

  const appliedFilters: AppliedFilters = {
    categories: state.categories,
    servingStyles: state.servingStyles,
    availableOnly: state.availableOnly,
    ...(state.minPrice !== undefined ? { minPrice: state.minPrice } : {}),
    ...(state.maxPrice !== undefined ? { maxPrice: state.maxPrice } : {}),
  };

  const categoryNameBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const category of facets?.categories ?? []) {
      map.set(category.slug, category.name);
    }
    return map;
  }, [facets]);

  const showingFrom = meta && meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const showingTo = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  const hasChips =
    state.q !== "" ||
    state.categories.length > 0 ||
    state.servingStyles.length > 0 ||
    state.availableOnly ||
    state.minPrice !== undefined ||
    state.maxPrice !== undefined;

  return (
    <>
      {/* Toolbar: search + sort */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <PackageSearch
            value={state.q}
            onSearch={(term) => navigate({ ...state, q: term, page: 1 })}
            busy={loading}
          />
        </div>
        <PackageSort
          value={state.sort}
          onChange={(sort) => navigate({ ...state, sort, page: 1 })}
        />
      </div>

      {/* Result count + active filter pills */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-neutral-400">
          {loading ? (
            "Loading packages…"
          ) : meta && meta.total > 0 ? (
            <>
              Showing{" "}
              <span className="font-semibold text-white">
                {showingFrom}–{showingTo}
              </span>{" "}
              of <span className="font-semibold text-white">{meta.total}</span>{" "}
              {meta.total === 1 ? "package" : "packages"}
            </>
          ) : error ? (
            "Unable to load packages"
          ) : (
            "0 packages"
          )}
        </p>

        {hasChips && (
          <div className="flex flex-wrap items-center gap-2">
            {state.q && (
              <button
                type="button"
                onClick={() => navigate({ ...state, q: "", page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-600/15 px-3 py-1 text-xs font-medium text-red-200 transition-colors hover:bg-red-600/25 hover:text-white"
              >
                &ldquo;{state.q}&rdquo;
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
            {state.availableOnly && (
              <button
                type="button"
                onClick={() => navigate({ ...state, availableOnly: false, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-600/15 px-3 py-1 text-xs font-medium text-red-200 transition-colors hover:bg-red-600/25 hover:text-white"
              >
                Available Only
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
            {state.categories.map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() =>
                  navigate({
                    ...state,
                    categories: state.categories.filter((entry) => entry !== slug),
                    page: 1,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-600/15 px-3 py-1 text-xs font-medium text-red-200 transition-colors hover:bg-red-600/25 hover:text-white"
              >
                {categoryNameBySlug.get(slug) ?? slug}
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
            {state.servingStyles.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() =>
                  navigate({
                    ...state,
                    servingStyles: state.servingStyles.filter((entry) => entry !== style),
                    page: 1,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-600/15 px-3 py-1 text-xs font-medium text-red-200 transition-colors hover:bg-red-600/25 hover:text-white"
              >
                {style}
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
            {(state.minPrice !== undefined || state.maxPrice !== undefined) && (
              <button
                type="button"
                onClick={() =>
                  navigate({
                    ...state,
                    minPrice: undefined,
                    maxPrice: undefined,
                    page: 1,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-600/15 px-3 py-1 text-xs font-medium text-red-200 transition-colors hover:bg-red-600/25 hover:text-white"
              >
                ৳{state.minPrice ?? 0}–{state.maxPrice ?? "∞"}
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="w-full lg:w-72 xl:w-80">
          <PackageFilters
            facets={facets}
            applied={appliedFilters}
            onChange={applyFilters}
            onClear={clearFilters}
          />
        </div>

        <div className="min-w-0 flex-1">
          {error ? (
            <ErrorState
              description={error}
              onRetry={() => setAttempt((value) => value + 1)}
            />
          ) : (
            <>
              <PackageGrid
                items={items}
                loading={loading}
                hasFilters={hasActivePackageFilters(state)}
                onClearFilters={clearFilters}
              />
              {meta && !loading && (
                <Pagination
                  page={meta.page}
                  totalPages={meta.totalPages}
                  onChange={(page) => navigate({ ...state, page })}
                />
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
