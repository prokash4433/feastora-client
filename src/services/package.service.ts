import { api } from "@/lib/api-client";
import type { Paginated, PaginationMeta } from "@/types/api";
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
 *   listPackages()           GET    /packages                   public
 *   getPackageFacets()       GET    /packages/facets            public
 *   getPackageById()         GET    /packages/:id               public
 *   getPackageMenuItems()    GET    /packages/:id/menu-items    public (separate collection)
 *   getSaveStatus()          GET    /packages/:id/save-status   auth
 *   savePackage()            POST   /packages/:id/save          auth
 *   unsavePackage()          DELETE /packages/:id/save          auth
 *   listManagerPackages()    GET    /manager/packages           manager/admin (own packages)
 *   getManagerPackage()      GET    /manager/packages/:id       manager/admin (owner)
 *   updateManagerPackage()   PATCH  /manager/packages/:id       manager/admin (owner)
 *   deleteManagerPackage()   DELETE /packages/:id               manager/admin (owner, booking-safe)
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

export function getPackageById(id: string, signal?: AbortSignal): Promise<PackageDetail> {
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
  return api.post<{ saved: true }>(
    `/packages/${encodeURIComponent(id)}/save`,
    undefined,
    {
      auth: true,
    },
  );
}

export function unsavePackage(id: string): Promise<{ saved: false }> {
  return api.remove<{ saved: false }>(`/packages/${encodeURIComponent(id)}/save`, {
    auth: true,
  });
}

// ---------------------------------------------------------------------------
// Manager package CRUD (FR-061–FR-063)
// ---------------------------------------------------------------------------

/** One menu item as the manager edit form round-trips it (FR-062). */
export interface ManagerMenuItem {
  /** Server-assigned on reads; optional on writes (it rebuilds items anyway). */
  id?: string;
  name: string;
  course: MenuCourse;
  description?: string;
  image?: string;
  dietaryTags?: string[];
  isVegetarian?: boolean;
  isSpicy?: boolean;
}

/**
 * A package as `/manager/packages` returns it — the manager CRUD view of the
 * same MongoDB document the public catalogue reads (aliases like `title`
 * / `pricePerGuest` are resolved server-side).
 */
export interface ManagerPackage {
  id: string;
  managerId: string;
  title: string;
  description: string;
  category: string;
  servingStyle: string;
  pricePerGuest: number;
  minGuests: number;
  maxGuests: number;
  imageUrl: string | null;
  images: string[];
  menuItems: ManagerMenuItem[];
  cuisineTypes: string[];
  isAvailable: boolean;
  isActive: boolean;
  additionalInfo: string;
  /** `hidden` once the package has been archived because bookings exist. */
  visibility: "visible" | "hidden";
  createdAt: string;
  updatedAt: string;
}

/** Fields a manager may edit (FR-063 — everything on the create form). */
export interface ManagerPackageUpdateInput {
  title?: string;
  description?: string;
  category?: string;
  servingStyle?: ServingStyle;
  pricePerGuest?: number;
  minGuests?: number;
  maxGuests?: number;
  imageUrl?: string | null;
  images?: string[];
  additionalInfo?: string;
  menuItems?: ManagerMenuItem[];
  isAvailable?: boolean;
  isActive?: boolean;
}

/** Result of `DELETE /packages/:id` — archived when bookings exist. */
export interface ManagerPackageDeleteResult {
  deleted: boolean;
  archived: boolean;
  bookingCount: number;
}

/** Query params of `GET /manager/packages` (the manager's own packages). */
export interface ManagerPackageListParams {
  q?: string;
  category?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

function managerPackagesQuery(params: ManagerPackageListParams): string {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.category) query.set("category", params.category);
  if (params.isActive !== undefined) query.set("isActive", String(params.isActive));
  if (params.page && params.page > 1) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  return query.toString();
}

/** The signed-in manager's own packages — never someone else's (FR-063). */
export function listManagerPackages(
  params: ManagerPackageListParams = {},
  signal?: AbortSignal,
): Promise<{ items: ManagerPackage[]; pagination: PaginationMeta }> {
  const qs = managerPackagesQuery(params);
  return api.get(`/manager/packages${qs ? `?${qs}` : ""}`, { auth: true, signal });
}

/** One package for the edit form, including its full menu (owner only). */
export function getManagerPackage(
  id: string,
  signal?: AbortSignal,
): Promise<ManagerPackage> {
  return api.get<ManagerPackage>(`/manager/packages/${encodeURIComponent(id)}`, {
    auth: true,
    signal,
  });
}

/** Persist an edit — name, description, category, pricing, images, menu… */
export function updateManagerPackage(
  id: string,
  body: ManagerPackageUpdateInput,
): Promise<ManagerPackage> {
  return api.patch<ManagerPackage>(`/manager/packages/${encodeURIComponent(id)}`, body, {
    auth: true,
  });
}

/**
 * Delete a package (FR-063). The server never removes a package that has
 * bookings — it archives it instead so historical bookings keep their data.
 */
export function deleteManagerPackage(id: string): Promise<ManagerPackageDeleteResult> {
  return api.remove<ManagerPackageDeleteResult>(`/packages/${encodeURIComponent(id)}`, {
    auth: true,
  });
}
