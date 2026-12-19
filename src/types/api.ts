/**
 * Transport-level DTOs shared by every API call.
 * Contract: feastora-docs/api-documentation.md §1 (envelope, codes, pagination).
 *
 * DTO convention: API responses expose `id` — the Mongo `_id` renamed by the
 * server when it serialises documents.
 */

/** Uniform envelope returned by every Express endpoint (§1.1). */
export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: { code?: ApiErrorCode | string; details?: unknown };
}

/** Error codes the API can return (§1.2). */
export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "BAD_JSON"
  | "CAST_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "NOT_IMPLEMENTED";

/** Meta block carried by every paginated list response (§1.4, CH-1). */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Shape of `data` for list endpoints: items + meta. */
export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

/** Backend-driven list query parameters (§1.4, CH-1). */
export interface ListQuery {
  q?: string;
  page?: number;
  limit?: number;
  sort?: string;
}
