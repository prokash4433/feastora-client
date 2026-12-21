/** Product-wide constants shared by navigation, dashboards and lists. */

export const APP_NAME = "Feastora";

export const APP_TAGLINE = "Luxury & Elegant Catering Service Management Platform";

/** Navbar links (FR-001). */
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

/** Auth routes (FR-001, FR-011, FR-015). */
export const AUTH_ROUTES = {
  login: "/login",
  register: "/register",
} as const;

/** Role → dashboard root (FR-017, user-roles-and-permissions.md §3). */
export const DASHBOARD_ROUTES = {
  customer: "/dashboard/customer",
  manager: "/dashboard/manager",
  admin: "/dashboard/admin",
} as const;

/** Default page size for paginated lists (FR-034) — the 3×3 grid of the
 * reference design ("Showing 10–18 of 30 packages" = 9 per page). */
export const DEFAULT_PAGE_SIZE = 9;
