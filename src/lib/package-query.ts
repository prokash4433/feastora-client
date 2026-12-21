import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import type { ServingStyle } from "@/types/package";

/** Backend sort modes for the public package list (FR-033). */
export type PackageSortMode = "newest" | "price_asc" | "price_desc";

/** Normalized URL state shared between SSR (`page.tsx`) and CSR (`PackagesBrowser.tsx`). */
export interface PackageUrlState {
  q: string;
  categories: string[];
  servingStyles: ServingStyle[];
  availableOnly: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort: PackageSortMode;
  page: number;
}

const VALID_SORTS: readonly PackageSortMode[] = ["newest", "price_asc", "price_desc"];
const VALID_SERVING_STYLES: readonly ServingStyle[] = [
  "Buffet",
  "Plated",
  "Live Station",
  "Box Meal",
];

function firstValue(value: string | string[] | null | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value ?? undefined;
}

function parseOptionalNumber(raw: string | undefined): number | undefined {
  if (raw === undefined || raw.trim() === "") return undefined;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

/** Parse either a `URLSearchParams` instance or Next.js `searchParams` record. */
export function parsePackageUrlState(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
): PackageUrlState {
  const get = (key: string): string | undefined =>
    input instanceof URLSearchParams ? (input.get(key) ?? undefined) : firstValue(input[key]);

  const rawSort = get("sort");
  const rawPage = get("page");
  const rawAvailable = get("availableOnly");
  const min = parseOptionalNumber(get("minPrice"));
  const max = parseOptionalNumber(get("maxPrice"));
  const parsedPage =
    rawPage !== undefined && Number.isFinite(Number(rawPage))
      ? Math.max(1, Math.floor(Number(rawPage)))
      : 1;

  const categories = (get("category") ?? "")
    .split(",")
    .map((slug) => slug.trim())
    .filter(Boolean);

  const servingStyles = (get("servingStyle") ?? "")
    .split(",")
    .map((style) => style.trim())
    .filter((style): style is ServingStyle =>
      VALID_SERVING_STYLES.includes(style as ServingStyle),
    );

  return {
    q: (get("q") ?? "").trim(),
    categories,
    servingStyles,
    availableOnly: rawAvailable === "true" || rawAvailable === "1",
    ...(min !== undefined ? { minPrice: min } : {}),
    ...(max !== undefined ? { maxPrice: max } : {}),
    sort: VALID_SORTS.includes(rawSort as PackageSortMode)
      ? (rawSort as PackageSortMode)
      : "newest",
    page: parsedPage,
  };
}

/** Canonical query string for browser URLs (e.g. `""` or `"?category=wedding&sort=price_asc"`). */
export function serializePackageUrlState(state: PackageUrlState): string {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.categories.length) params.set("category", state.categories.join(","));
  if (state.servingStyles.length) {
    params.set("servingStyle", state.servingStyles.join(","));
  }
  if (state.availableOnly) params.set("availableOnly", "true");
  if (state.minPrice !== undefined) params.set("minPrice", String(state.minPrice));
  if (state.maxPrice !== undefined) params.set("maxPrice", String(state.maxPrice));
  if (state.sort !== "newest") params.set("sort", state.sort);
  if (state.page > 1) params.set("page", String(state.page));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/** Build the Express API query string from normalized URL state. */
export function toApiListParams(state: PackageUrlState) {
  return {
    ...(state.q ? { q: state.q } : {}),
    ...(state.categories.length ? { categories: state.categories } : {}),
    ...(state.servingStyles.length ? { servingStyles: state.servingStyles } : {}),
    ...(state.availableOnly ? { availableOnly: true } : {}),
    ...(state.minPrice !== undefined ? { minPrice: state.minPrice } : {}),
    ...(state.maxPrice !== undefined ? { maxPrice: state.maxPrice } : {}),
    sort: state.sort,
    page: state.page,
    limit: DEFAULT_PAGE_SIZE,
  };
}

export function hasActivePackageFilters(state: PackageUrlState): boolean {
  return (
    state.q !== "" ||
    state.categories.length > 0 ||
    state.servingStyles.length > 0 ||
    state.availableOnly ||
    state.minPrice !== undefined ||
    state.maxPrice !== undefined ||
    state.sort !== "newest"
  );
}
