"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PackageFilters, type AppliedFilters } from "./PackageFilters";
import { PackageGrid } from "./PackageGrid";
import { PackageSearch } from "./PackageSearch";
import { PackageSort } from "./PackageSort";
import { Pagination } from "@/components/shared/Pagination";
import { ErrorState } from "@/components/shared/ErrorState";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { ApiError } from "@/lib/api-client";
import {
  getPackageFacets,
  listPackages,
  type PackageSort as SortMode,
} from "@/services/package.service";
import type { PackageFacets, PackageListItem } from "@/types/package";
import type { PaginationMeta } from "@/types/api";

/**
 * Interactive body of the All Catering Packages page (FR-030–FR-034).
 *
 * Every control (search, category, price range, sort, page) serialises
 * into the URL query string, and the URL drives a single backend query
 * (CH-1) — refresh, back/forward and shared links all reproduce the same
 * view. Facets (category counts, price bounds) load once alongside.
 */

interface UrlState {
  q: string;
  categories: string[];
  minPrice?: number;
  maxPrice?: number;
  sort: SortMode;
  page: number;
}

const SORTS: SortMode[] = ["newest", "price_asc", "price_desc"];

function readUrl(params: URLSearchParams): UrlState {
  const rawSort = params.get("sort");
  const rawMin = params.get("minPrice");
  const rawMax = params.get("maxPrice");
  const rawPage = params.get("page");
  const min =
    rawMin !== null && Number.isFinite(Number(rawMin)) && rawMin !== ""
      ? Number(rawMin)
      : undefined;
  const max =
    rawMax !== null && Number.isFinite(Number(rawMax)) && rawMax !== ""
      ? Number(rawMax)
      : undefined;
  const page =
    rawPage !== null && Number.isFinite(Number(rawPage))
      ? Math.max(1, Math.floor(Number(rawPage)))
      : 1;

  return {
    q: params.get("q") ?? "",
    categories: (params.get("category") ?? "")
      .split(",")
      .map((slug) => slug.trim())
      .filter(Boolean),
    ...(min !== undefined ? { minPrice: min } : {}),
    ...(max !== undefined ? { maxPrice: max } : {}),
    sort: SORTS.includes(rawSort as SortMode) ? (rawSort as SortMode) : "newest",
    page,
  };
}

function writeUrl(state: UrlState): string {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.categories.length) params.set("category", state.categories.join(","));
  if (state.minPrice !== undefined) params.set("minPrice", String(state.minPrice));
  if (state.maxPrice !== undefined) params.set("maxPrice", String(state.maxPrice));
  if (state.sort !== "newest") params.set("sort", state.sort);
  if (state.page > 1) params.set("page", String(state.page));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

function hasActiveFilters(state: UrlState): boolean {
  return (
    state.q !== "" ||
    state.categories.length > 0 ||
    state.minPrice !== undefined ||
    state.maxPrice !== undefined ||
    state.sort !== "newest"
  );
}

export function PackagesBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [facets, setFacets] = useState<PackageFacets | null>(null);
  /** Result of the latest completed query, tagged with the key it answers. */
  const [result, setResult] = useState<{
    key: string;
    items: PackageListItem[];
    meta: PaginationMeta | null;
    error: string | null;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Memoised on the serialised query so the URL (not object identity)
  // drives every downstream computation.
  const queryString = searchParams.toString();
  const state = useMemo(() => readUrl(new URLSearchParams(queryString)), [queryString]);
  /** Serialised URL part (what the backend query answers) + a retry nonce. */
  const urlKey = useMemo(() => writeUrl(state), [state]);
  const queryKey = `${urlKey}#${attempt}`;
  const requestSeq = useRef(0);

  const navigate = useCallback(
    (next: UrlState) => {
      router.replace(`${pathname}${writeUrl(next)}`, { scroll: false });
    },
    [router, pathname],
  );

  // Facets (category counts + catalogue price bounds) load once.
  useEffect(() => {
    const controller = new AbortController();
    getPackageFacets(controller.signal)
      .then(setFacets)
      .catch(() => {
        /* sidebar degrades to counts-less; the grid still works */
      });
    return () => controller.abort();
  }, []);

  // One backend query per URL state (CH-1). `loading` and `error` are
  // derived below from `result.key` vs the current `queryKey` — no
  // synchronous setState inside this effect.
  useEffect(() => {
    const seq = ++requestSeq.current;
    const controller = new AbortController();
    const params = readUrl(new URLSearchParams(urlKey));

    listPackages(
      {
        ...(params.q ? { q: params.q } : {}),
        ...(params.categories.length ? { categories: params.categories } : {}),
        ...(params.minPrice !== undefined ? { minPrice: params.minPrice } : {}),
        ...(params.maxPrice !== undefined ? { maxPrice: params.maxPrice } : {}),
        sort: params.sort,
        page: params.page,
        limit: DEFAULT_PAGE_SIZE,
      },
      controller.signal,
    )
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

  /** The held result answers the current query only when the keys match. */
  const loading = result?.key !== queryKey;
  const error = loading ? null : (result?.error ?? null);
  const items = loading ? [] : (result?.items ?? []);
  const meta = loading ? null : (result?.meta ?? null);

  /** Filter/sort/search changes restart at page 1 (CH-1). */
  const applyFilters = (filters: AppliedFilters) => {
    navigate({
      ...state,
      categories: filters.categories,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      page: 1,
    });
  };

  const clearFilters = () => {
    navigate({ q: "", categories: [], sort: "newest", page: 1 });
  };

  const appliedFilters: AppliedFilters = {
    categories: state.categories,
    ...(state.minPrice !== undefined ? { minPrice: state.minPrice } : {}),
    ...(state.maxPrice !== undefined ? { maxPrice: state.maxPrice } : {}),
  };

  const showingFrom = meta && meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const showingTo = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page heading */}
      <header className="text-center">
        <p className="text-xs font-medium uppercase tracking-[0.35em] text-red-500">
          Catering Services
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold text-white sm:text-5xl">
          All Catering Packages
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
          Explore every published package — search by name, filter by category and price,
          and open any package for the full menu.
        </p>
      </header>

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

      {/* Result count (FR-034) */}
      <p aria-live="polite" className="mt-5 text-sm text-neutral-400">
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
        ) : (
          "0 packages"
        )}
      </p>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="w-full lg:w-72">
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
                hasFilters={hasActiveFilters(state)}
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
    </div>
  );
}
