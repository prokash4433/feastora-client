/**
 * DTOs for the CaterPro Assistant chat endpoint (FR-090–FR-093,
 * feastora-docs/api-documentation.md §3.9).
 *
 * Every field here is produced by the Express API — package ids, prices,
 * menu items and estimated totals are re-verified server-side against
 * MongoDB before they are sent, so this file never carries anything the
 * browser computed itself.
 */

/** One turn of the conversation sent to `POST /ai/chat`. */
export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

/** Optional pointer to the package page the customer is looking at. */
export interface ChatContext {
  packageId?: string;
}

/** A recommendation card payload — mirrors `PackageRecommendation` on the API. */
export interface RecommendedPackage {
  id: string;
  name: string;
  description: string;
  category: string;
  image?: string;
  pricePerPerson: number;
  currency: string;
  minGuestCount: number;
  servingStyle?: string;
  /** Guest count the estimate was computed for (when the customer said it). */
  guestCount?: number;
  /** pricePerPerson × guestCount — computed by the API, never by the client. */
  estimatedTotal?: number;
  /** `true`/`false` when a budget was stated, `null` otherwise. */
  withinBudget: boolean | null;
  /** Amount over budget (present only when positive). */
  budgetDifference?: number;
  availability: "available";
  meetsMinGuests: boolean;
  /** Included menu item names (bounded excerpt). */
  menuSummary: string[];
  menuItemCount: number;
  additionalInfo?: string;
}

/** A real menu item the assistant suggested, tied to the package it is in. */
export interface MenuSuggestion {
  itemName: string;
  course: string;
  packageId: string;
  packageName: string;
}

/** Requirements the API extracted from the conversation (echoed back). */
export interface ExtractedRequirements {
  eventType?: string;
  guestCount?: number;
  budget?: number;
  foodPreferences: string[];
  dietaryRestrictions: string[];
  preferredCategories: string[];
  additionalRequirements: string[];
}

/** `data` of a successful `POST /ai/chat`. */
export interface ChatResponse {
  reply: string;
  requirements: ExtractedRequirements;
  packages: RecommendedPackage[];
  menuSuggestions: MenuSuggestion[];
}

/**
 * Client-side transcript entry (UI state, not an API DTO).
 *
 * `ephemeral` marks the locally-authored greeting that is never sent back
 * to the API; `error` marks a failure bubble that offers a Retry action
 * and carries the user text needed to replay it.
 */
export interface ChatUiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  packages?: RecommendedPackage[];
  menuSuggestions?: MenuSuggestion[];
  ephemeral?: boolean;
  error?: boolean;
  retryText?: string;
}
