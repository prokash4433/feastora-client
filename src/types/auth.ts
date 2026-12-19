/**
 * Authentication & user DTOs.
 * Sources: feastora-docs/user-roles-and-permissions.md (roles),
 * database-design.md §2.1 (user document), requirements FR-011–FR-017.
 */

/** The three platform roles (FR-013, FR-014 — set server-side only). */
export type Role = "customer" | "manager" | "admin";

/** Account lifecycle (manager deactivation, FR-071 / OPEN-10). */
export type AccountStatus = "active" | "suspended";

/** Manager business profile embedded on the user document (FR-069). */
export interface BusinessProfile {
  name: string;
  description?: string;
  contactNumber?: string;
  address?: string;
  image?: string;
}

/** User as returned by `GET /users/me` (FR-055). */
export interface User {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  status: AccountStatus;
  phone?: string;
  address?: string;
  /** Present for managers only (FR-069). */
  business?: BusinessProfile;
  createdAt: string;
}

/**
 * Minimal identity attached to an authenticated request/session.
 * Populated by the Better Auth + JWT flow in Stage 2 (CH-2).
 */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
}
