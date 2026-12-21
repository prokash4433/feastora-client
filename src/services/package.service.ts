import { api } from "@/lib/api-client";
import type { Paginated } from "@/types/api";
import type {
  MenuCourse,
  PackageDetail,
  PackageFacets,
  PackageListItem,
  PackageMenuItemsResult,
  ServingStyle,
} from "@/types/package";

/**
 * Package endpoints — feastora-docs/api-documentation.md §3.2.
 *
 * Implemented:
 *   listPackages()         GET    /packages                   public
 *   getPackageFacets()     GET    /packages/facets            public
 *   getPackageById()       GET    /packages/:id               public
 *   getPackageMenuItems()  GET    /packages/:id/menu-items    public (separate collection)
 *   getSaveStatus()        GET    /packages/:id/save-status   auth
 *   savePackage()          POST   /packages/:id/save          auth
 *   unsavePackage()        DELETE /packages/:id/save          auth
 */

/** Backend sort modes for the public list (FR-033, api-documentation §1.4). */
export type PackageSort = "newest" | "price_asc" | "price_desc";

/** Query params of one backend-driven list request (CH-1). */
export interface PackageListParams {
  q?: string;
  /** Category slugs — the API accepts comma-separated multi-select. */
  categories?: string[];
  /** Serving style values — comma-separated multi-select. */
  servingStyles?: ServingStyle[];
  /** When true, return only available packages. */
  availableOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: PackageSort;
  page?: number;
  limit?: number;
}

/** One page of packages plus pagination meta (api-documentation §1.4). */
export type PackageListResult = Paginated<PackageListItem>;

/** Build the query string for `GET /packages` (shared by client and server fetchers). */
export function buildPackageQueryString(params: PackageListParams = {}): string {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.categories?.length) query.set("category", params.categories.join(","));
  if (params.servingStyles?.length) {
    query.set("servingStyle", params.servingStyles.join(","));
  }
  if (params.availableOnly) query.set("availableOnly", "true");
  if (params.minPrice !== undefined) query.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined) query.set("maxPrice", String(params.maxPrice));
  if (params.sort && params.sort !== "newest") query.set("sort", params.sort);
  if (params.page && params.page > 1) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  return query.toString();
}

export async function listPackages(
  params: PackageListParams = {},
  signal?: AbortSignal,
): Promise<PackageListResult> {
  const qs = buildPackageQueryString(params);
  return api.get<PackageListResult>(`/packages${qs ? `?${qs}` : ""}`, { signal });
}

export function getPackageFacets(signal?: AbortSignal): Promise<PackageFacets> {
  return api.get<PackageFacets>("/packages/facets", { signal });
}

export function getPackageById(
  id: string,
  signal?: AbortSignal,
): Promise<PackageDetail> {
  return api.get<PackageDetail>(`/packages/${encodeURIComponent(id)}`, { signal });
}

export function getPackageMenuItems(
  id: string,
  options: { course?: MenuCourse; q?: string } = {},
  signal?: AbortSignal,
): Promise<PackageMenuItemsResult> {
  const query = new URLSearchParams();
  if (options.course) query.set("course", options.course);
  if (options.q?.trim()) query.set("q", options.q.trim());
  const qs = query.toString();
  return api.get<PackageMenuItemsResult>(
    `/packages/${encodeURIComponent(id)}/menu-items${qs ? `?${qs}` : ""}`,
    { signal },
  );
}

export function getSaveStatus(
  id: string,
  signal?: AbortSignal,
): Promise<{ saved: boolean }> {
  return api.get<{ saved: boolean }>(`/packages/${encodeURIComponent(id)}/save-status`, {
    auth: true,
    signal,
  });
}

export function savePackage(id: string): Promise<{ saved: true }> {
  return api.post<{ saved: true }>(`/packages/${encodeURIComponent(id)}/save`, undefined, {
    auth: true,
  });
}

export function unsavePackage(id: string): Promise<{ saved: false }> {
  return api.remove<{ saved: false }>(`/packages/${encodeURIComponent(id)}/save`, {
    auth: true,
  });
}
