"use client";

import { useEffect } from "react";
import { Printer, X } from "lucide-react";
import type { PaymentSummary } from "@/services/payment.service";

/**
 * Printable payment receipt (FR-083/FR-086 follow-through).
 *
 * The receipt renders ONLY what the server already recorded in MongoDB —
 * transaction id, booking, package, guests, per-person price, total, status,
 * payment date, method and the Stripe references. Nothing here is computed
 * from a redirect URL or a client-side price.
 *
 * Printing: the receipt is a white "paper" card, so `window.print()` produces
 * a legible document without browser background printing. The host page wraps
 * its own content in `print:hidden`, so only the receipt leaves the printer.
 */
export interface PaymentReceiptProps {
  payment: PaymentSummary;
  /** Booking reference (`FST-…`) when the host page knows it. */
  bookingRef?: string;
  /** Event date (`YYYY-MM-DD`) when the host page knows it. */
  eventDate?: string;
  onClose: () => void;
}

function formatAmount(amount: number, currency: string): string {
  const code = (currency || "BDT").toUpperCase();
  if (code === "BDT") return `৳${amount.toLocaleString("en-US")}`;
  if (code === "USD") return `$${amount.toLocaleString("en-US")}`;
  return `${amount.toLocaleString("en-US")} ${code}`;
}

function formatDateTime(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-neutral-200 py-2.5 text-sm">
      <dt className="shrink-0 text-neutral-500">{label}</dt>
      <dd className="break-words text-right font-medium text-neutral-900">{value}</dd>
    </div>
  );
}

export function PaymentReceipt({
  payment,
  bookingRef,
  eventDate,
  onClose,
}: PaymentReceiptProps) {
  // Escape closes the dialog; the print stylesheet hides the host page.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const isPaid = payment.status === "Paid";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Payment receipt"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 p-4 backdrop-blur-sm print:static print:block print:overflow-visible print:bg-transparent print:p-0 print:backdrop-blur-none"
    >
      <div className="mx-auto my-8 w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] print:my-0 print:max-w-none print:rounded-none print:border-0 print:shadow-none">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-red-600 pb-4">
          <div>
            <p className="font-heading text-xl font-bold tracking-tight text-neutral-900">
              Feastora
            </p>
            <p className="mt-0.5 text-xs font-semibold uppercase tracking-widest text-red-600">
              Payment Receipt
            </p>
          </div>
          <span
            className={
              isPaid
                ? "rounded-full border border-emerald-500/40 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                : "rounded-full border border-amber-400/50 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700"
            }
          >
            {payment.status}
          </span>
        </div>

        {/* Amount */}
        <div className="mt-5 rounded-xl bg-neutral-950 p-4 text-center print:border print:border-neutral-300 print:bg-white">
          <p className="text-xs uppercase tracking-wider text-neutral-400 print:text-neutral-500">
            {isPaid ? "Total paid" : "Amount"}
          </p>
          <p className="mt-1 font-heading text-3xl font-bold text-red-600 print:text-red-700">
            {formatAmount(payment.amount, payment.currency)}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500 print:text-neutral-600">
            Currency {payment.currency.toUpperCase()} · {payment.paymentMethod ?? "card"}
          </p>
        </div>

        {/* Facts */}
        <dl className="mt-4">
          <Row label="Transaction ID" value={payment.transactionId} />
          <Row label="Booking" value={bookingRef ? `${bookingRef} · ${payment.bookingId}` : payment.bookingId} />
          <Row label="Package" value={payment.packageTitle || "Catering Package"} />
          {eventDate ? <Row label="Event date" value={eventDate} /> : null}
          <Row
            label="Guests"
            value={payment.guestCount ? String(payment.guestCount) : "—"}
          />
          <Row
            label="Price per person"
            value={
              payment.pricePerPerson
                ? formatAmount(payment.pricePerPerson, payment.currency)
                : "—"
            }
          />
          <Row label="Payment date" value={formatDateTime(payment.paidAt ?? payment.createdAt)} />
          {payment.customerEmail ? (
            <Row label="Billed to" value={payment.customerEmail} />
          ) : null}
          {payment.stripePaymentIntentId ? (
            <Row label="Payment Intent" value={payment.stripePaymentIntentId} />
          ) : null}
          {payment.stripeSessionId ? (
            <Row label="Checkout Session" value={payment.stripeSessionId} />
          ) : null}
        </dl>

        {/* Footer */}
        <p className="mt-4 text-[11px] leading-relaxed text-neutral-500 print:text-neutral-600">
          Payment status is recorded by our server after verifying Stripe&apos;s signed
          webhook — never from the redirect URL. Card details are entered on
          Stripe&apos;s hosted checkout and are never seen or stored by Feastora.
        </p>
        <p className="mt-2 text-[11px] text-neutral-400 print:text-neutral-500">
          Issued {formatDateTime(new Date().toISOString())} · {payment.provider ?? "stripe"}
        </p>

        {/* Actions — never printed */}
        <div className="mt-6 flex gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-xs font-semibold text-white hover:bg-red-500"
          >
            <Printer className="h-4 w-4" />
            Print / Save as PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center gap-2 rounded-xl border border-neutral-300 px-4 py-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
          >
            <X className="h-4 w-4" />
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
