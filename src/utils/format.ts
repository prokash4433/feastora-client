/**
 * Presentation helpers for money, dates and counts.
 *
 * Money formatting takes the currency explicitly: the platform currency is an
 * open decision (`OPEN-03`) and must never be hard-coded here — callers pass
 * the `currency` field carried by the entity itself.
 */

/** Intl currency formatting, e.g. `formatMoney(1250, "BDT")` → "BDT 1,250.00". */
export function formatMoney(amount: number, currency: string, locale = "en-US"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
}

/** Grouped integer/decimal formatting for stats and counters. */
export function formatNumber(value: number, locale = "en-US"): string {
  return new Intl.NumberFormat(locale).format(value);
}

/**
 * Medium date rendered in UTC so date-only strings (e.g. `eventDate`) never
 * shift a day depending on the viewer's timezone. Returns "—" for invalid input.
 */
export function formatDate(isoDate: string, locale = "en-US"): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date);
}

/** Date + local time for timestamps (`createdAt`, `paidAt`). */
export function formatDateTime(isoDate: string, locale = "en-US"): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
