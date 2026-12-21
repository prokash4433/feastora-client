import { api } from "@/lib/api-client";
import type { Paginated } from "@/types/api";
import type { PackageFacets, PackageListItem } from "@/types/package";

/**
 * Package endpoints — feastora-docs/api-documentation.md §3.2.
 *
 * Implemented (Stage 3 — All Catering Packages page):
 *   listPackages()       GET /packages           public — CH-1 backend search/filter/sort/page
 *   getPackageFacets()   GET /packages/facets    public — filter sidebar counts + price bounds
 *
 * Planned: featuredPackages() (FR-021), getPackage() (FR-040),
 * manager/admin CRUD (FR-061–FR-063, FR-073).
 *
 * All calls go through the shared transport in `@/lib/api-client`.
 */

/** Backend sort modes for the public list (FR-033, api-documentation §1.4). */
export type PackageSort = "newest" | "price_asc" | "price_desc";

/** Query params of one backend-driven list request (CH-1). */
export interface PackageListParams {
  q?: string;
  /** Category slugs — the API accepts comma-separated multi-select. */
  categories?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: PackageSort;
  page?: number;
  limit?: number;
}

/** One page of packages plus pagination meta (api-documentation §1.4). */
export type PackageListResult = Paginated<PackageListItem>;

/**
 * Fetch one page of the public catalogue. Every control on the page maps
 * to a query parameter — nothing is filtered client-side (CH-1).
 */
export async function listPackages(
  params: PackageListParams = {},
  signal?: AbortSignal,
): Promise<PackageListResult> {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.categories?.length) query.set("category", params.categories.join(","));
  if (params.minPrice !== undefined) query.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined) query.set("maxPrice", String(params.maxPrice));
  if (params.sort && params.sort !== "newest") query.set("sort", params.sort);
  if (params.page && params.page > 1) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));

  const qs = query.toString();
  return api.get<PackageListResult>(`/packages${qs ? `?${qs}` : ""}`, { signal });
}

/** Category counts + price bounds for the filter sidebar (FR-032, FR-034). */
export function getPackageFacets(signal?: AbortSignal): Promise<PackageFacets> {
  return api.get<PackageFacets>("/packages/facets", { signal });
}
