/**
 * Catering catalogue DTOs.
 * Sources: feastora-docs/database-design.md §2.2–2.3,
 * requirements FR-021–FR-041 (browsing) and FR-061–FR-063 (manager CRUD).
 */
import type { BusinessProfile } from "./auth";

/** Menu item food categories (FR-062 — closed set). */
export type FoodCategory = "Main Course" | "Appetizer" | "Dessert" | "Beverage";

/** Admin visibility control (FR-073, OPEN-11). */
export type PackageVisibility = "visible" | "hidden";

/** Embedded menu item — lives inside a package, never queried alone (FR-062). */
export interface MenuItem {
  id: string;
  name: string;
  image?: string;
  description?: string;
  foodCategory: FoodCategory;
}

/** Catering category (FR-023 public list, FR-074 admin CRUD). */
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
}

/** Catering package as listed publicly (FR-030). */
export interface Package {
  id: string;
  managerId: string;
  categoryId: string;
  name: string;
  description: string;
  image?: string;
  /** Fixed price per person; never editable from a booking (FR-065). */
  pricePerPerson: number;
  /** Explicit because the platform currency is pending (OPEN-03). */
  currency: string;
  minGuestCount: number;
  menuItems: MenuItem[];
  additionalInfo?: string;
  visibility: PackageVisibility;
  createdAt: string;
}

/** Package list row may embed the owning manager for display (FR-041). */
export interface PackageWithManager extends Package {
  manager: {
    id: string;
    name: string;
    image?: string | null;
    business?: BusinessProfile;
  };
}

/** Category reference embedded on public list rows (FR-030 card tag). */
export interface CategoryRef {
  id: string;
  name: string;
  slug: string;
}

/**
 * One row of the All Packages grid (FR-030) — leaner than `Package`:
 * menu items are only needed on the detail route (FR-040).
 */
export interface PackageListItem {
  id: string;
  managerId: string;
  categoryId: string;
  category: CategoryRef;
  name: string;
  description: string;
  image?: string;
  pricePerPerson: number;
  currency: string;
  minGuestCount: number;
  visibility: PackageVisibility;
  createdAt: string;
}

/** Filter sidebar payload: category counts + catalogue price bounds (FR-032, FR-034). */
export interface PackageFacets {
  categories: (CategoryRef & { count: number })[];
  priceRange: { min: number | null; max: number | null };
  total: number;
}
