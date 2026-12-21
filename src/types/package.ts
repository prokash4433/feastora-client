/**
 * Catering catalogue DTOs.
 * Sources: feastora-docs/database-design.md §2.2–2.3,
 * requirements FR-021–FR-041 (browsing) and FR-061–FR-063 (manager CRUD).
 */
import type { BusinessProfile } from "./auth";

/** Menu item food categories (FR-062 — closed set). */
export type FoodCategory = "Main Course" | "Appetizer" | "Dessert" | "Beverage";

/** Catering serving styles stored on each package document in MongoDB. */
export type ServingStyle = "Buffet" | "Plated" | "Live Station" | "Box Meal";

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
  servingStyle?: ServingStyle;
  isAvailable?: boolean;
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
  servingStyle?: ServingStyle;
  isAvailable?: boolean;
  visibility: PackageVisibility;
  createdAt: string;
}

/** Serving style count aggregated on the backend from MongoDB. */
export interface ServingStyleFacet {
  value: ServingStyle;
  label: string;
  count: number;
}

/** Course names stored in the separate `package_menu_items` collection. */
export type MenuCourse = "Starters" | "Main Course" | "Desserts" | "Beverages";

/** Manager/business block — name and email stay empty until dynamic assignment. */
export interface PackageManagerInfo {
  id: string;
  name: string;
  email: string;
  businessName: string;
  verified: boolean;
  experienceYears?: number;
  eventsServed?: number;
  rating?: number;
  location?: string;
  phone?: string;
}

/** Full detail payload returned by `GET /packages/:id` (FR-040, FR-041). */
export interface PackageDetail extends PackageListItem {
  about: string;
  images: string[];
  servingStyleDetail?: string;
  servingDuration?: string;
  leadTimeDays?: number;
  staffIncluded?: string;
  dietaryOptions?: string;
  setupCleanup?: string;
  cancellationPolicy?: string;
  additionalInfo?: string;
  menuItemCount: number;
  courseCount: number;
  manager: PackageManagerInfo;
}

/** One item from the separate `package_menu_items` MongoDB collection. */
export interface PackageMenuItem {
  id: string;
  packageId: string;
  name: string;
  description: string;
  course: MenuCourse;
  courseOrder: number;
  itemOrder: number;
  image?: string;
  tags: string[];
}

export interface CourseCount {
  name: MenuCourse;
  count: number;
}

/** Payload of `GET /packages/:id/menu-items`. */
export interface PackageMenuItemsResult {
  items: PackageMenuItem[];
  courses: CourseCount[];
  totalItems: number;
  totalCourses: number;
}

/** Filter sidebar payload: category counts, serving styles, availability + price bounds (FR-032, FR-034). */
export interface PackageFacets {
  categories: (CategoryRef & { count: number })[];
  servingStyles?: ServingStyleFacet[];
  priceRange: { min: number | null; max: number | null };
  total: number;
  availableCount?: number;
}
