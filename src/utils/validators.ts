/**
 * Client-side validation helpers (FR-102 — dual-side validation: these run for
 * instant UX, the Express API re-validates every payload with zod).
 *
 * The helpers are policy-agnostic on purpose: exact rules (password length,
 * required fields) live with the forms/stages that introduce them, so nothing
 * is hard-coded before the auth policy is finalised (Stage 2, security-plan.md).
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trimmed non-empty check for required text inputs (FR-040, FR-055). */
export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

/** Pragmatic email shape check (FR-011, FR-015). */
export function isEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

/** Minimum length check (names, passwords — enforced server-side as well). */
export function hasMinLength(value: string, min: number): boolean {
  return value.length >= min;
}

/** Booking event dates must be in the future (FR-040 booking form). */
export function isFutureDate(dateIso: string): boolean {
  const date = new Date(dateIso);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() > Date.now();
}
