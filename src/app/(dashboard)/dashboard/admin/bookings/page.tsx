"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Eye,
  Loader2,
  MapPin,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import {
  ConfirmModal,
  Modal,
  PaginationBar,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { adminService } from "@/services/admin.service";
import type {
  AdminBookingDetail,
  AdminBookingItem,
  AdminUserItem,
} from "@/types/admin";
import { formatAmount, formatDate, formatDateTime } from "@/utils/format";

/**
 * `/dashboard/admin/bookings` — Manage All Bookings (FR-075).
 *
 * Platform-wide, unlike the manager portal: every booking on Feastora is
 * listed regardless of the owning manager, and the toolbar exposes the four
 * required filters (manager, event date, booking status, payment status)
 * plus a customer-name search.
 *
 * Permission boundary enforced by the API, mirrored here:
 *   - the server returns ALL bookings for an admin and refuses other roles;
 *   - the status console writes `bookingStatus` only — the endpoint rejects
 *     any attempt to send `paymentStatus`, so an admin can never mark a
 *     booking Paid by hand (FR-067 / FR-084);
 *   - "Awaiting Payment" is computed server-side from the stored fields.
 */

const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
  "Rejected",
  "Cancelled",
  "Flagged",
] as const;

/** The platform-facing payment vocabulary (FR-083). */
const PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Refunded"] as const;

/**
 * Booking documents store `Unpaid` where the payment ledger stores
 * `Pending`. Both mean "money not received yet", so the UI shows the
 * platform vocabulary the assignment asks for.
 */
function paymentLabel(status: string): string {
  return status === "Unpaid" ? "Pending" : status;
}

function AwaitingPaymentBadge() {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-orange-500/40 bg-orange-500/10 px-2.5 py-0.5 text-xs font-medium text-orange-300">
      <AlertTriangle className="h-3 w-3" />
      Awaiting Payment
    </span>
  );
}

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-black/50 p-3">
      <p className="text-[11px] uppercase tracking-wider text-neutral-500">{label}</p>
      <div className="mt-1 text-sm font-medium text-white">{children}</div>
    </div>
  );
}

export default function AdminBookingsPage() {
  const [items, setItems] = useState<AdminBookingItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState("");
  const [managerId, setManagerId] = useState("all");
  const [eventDate, setEventDate] = useState("");
  const [bookingStatus, setBookingStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [reportedOnly, setReportedOnly] = useState(false);

  const [managers, setManagers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const [detail, setDetail] = useState<AdminBookingDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const [pendingStatusChange, setPendingStatusChange] = useState<{
    booking: AdminBookingItem;
    nextStatus: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  // The manager filter needs the platform's manager roster — loaded once.
  useEffect(() => {
    adminService
      .listManagers({ page: 1, limit: 100 })
      .then((res) => setManagers(res.items))
      .catch(() => {
        /* the filter degrades to "All Managers" rather than blocking the list */
      });
  }, []);

  /**
   * Narrowed query for the platform-wide list — memoised so the effect below
   * only re-runs when a filter actually changes (a fresh object on every
   * render would refetch forever).
   */
  const queryParams = useMemo(
    () => ({
      page,
      limit: 10,
      search,
      bookingStatus,
      paymentStatus,
      eventDate,
      ...(managerId !== "all" ? { managerId } : {}),
      reportedOnly,
    }),
    [page, search, bookingStatus, paymentStatus, eventDate, managerId, reportedOnly],
  );

  // Initial + filter-driven load. Every setState sits inside an async
  // callback, never in the effect body itself, so there is no cascading
  // render on mount (react-hooks/set-state-in-effect).
  useEffect(() => {
    adminService
      .listBookings(queryParams)
      .then((res) => {
        setItems(res.items);
        setTotalPages(res.pagination.totalPages);
        setTotal(res.pagination.total);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load bookings");
      })
      .finally(() => setLoading(false));
  }, [queryParams, attempt]);

  /** Re-run the current query after a write (status change, note save). */
  const refresh = async () => {
    try {
      const res = await adminService.listBookings(queryParams);
      setItems(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotal(res.pagination.total);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Flipped from the EVENT HANDLERS that change a filter above, so the
   * loading skeleton appears immediately instead of a frame later.
   */
  const startFetch = () => {
    setLoading(true);
    setError(null);
  };

  const hasFilters =
    search.trim() !== "" ||
    managerId !== "all" ||
    eventDate !== "" ||
    bookingStatus !== "all" ||
    paymentStatus !== "all" ||
    reportedOnly;

  const resetFilters = () => {
    startFetch();
    setPage(1);
    setSearch("");
    setManagerId("all");
    setEventDate("");
    setBookingStatus("all");
    setPaymentStatus("all");
    setReportedOnly(false);
  };

  const confirmStatusChange = async () => {
    if (!pendingStatusChange) return;
    setSaving(true);
    try {
      await adminService.updateBookingStatus(
        pendingStatusChange.booking.id,
        pendingStatusChange.nextStatus,
      );
      setPendingStatusChange(null);
      await refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update booking status");
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (id: string) => {
    setDetail(null);
    setNoteDraft("");
    setDetailLoading(true);
    try {
      const d = await adminService.getBooking(id);
      setDetail(d);
      setNoteDraft(d.adminNotes ?? "");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load booking details");
    } finally {
      setDetailLoading(false);
    }
  };

  /** Store an investigation note — re-sends the CURRENT status untouched. */
  const saveNote = async () => {
    if (!detail) return;
    // A legacy status outside the API's enum cannot be re-sent; blocking here
    // keeps the note action honest instead of failing with a confusing 400.
    if (!(BOOKING_STATUSES as readonly string[]).includes(detail.bookingStatus)) return;
    setSavingNote(true);
    try {
      const updated = await adminService.updateBookingStatus(
        detail.id,
        detail.bookingStatus as (typeof BOOKING_STATUSES)[number],
        noteDraft.trim(),
      );
      setDetail(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save the note");
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-white">All Bookings</h2>
          <p className="mt-1 max-w-2xl text-sm text-neutral-400">
            Every booking across the platform, whatever manager owns it. Search, filter,
            inspect the payment trail, and handle reported or suspicious activity.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            startFetch();
            setAttempt((a) => a + 1);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-neutral-300 transition hover:border-red-500/40 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Filter bar — manager / event date / booking status / payment status */}
      <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
                startFetch();
              }}
              placeholder="Search by customer name..."
              aria-label="Search bookings by customer name"
              className="w-64 rounded-xl border border-white/10 bg-neutral-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500 focus:border-red-500/50 focus:outline-none"
            />
          </div>

          <select
            value={managerId}
            onChange={(e) => {
              setPage(1);
              setManagerId(e.target.value);
              startFetch();
            }}
            aria-label="Filter by manager"
            className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-red-500/50 focus:outline-none"
          >
            <option value="all">All Managers</option>
            {managers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={eventDate}
            onChange={(e) => {
              setPage(1);
              setEventDate(e.target.value);
              startFetch();
            }}
            aria-label="Filter by event date"
            className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-red-500/50 focus:outline-none"
          />

          <select
            value={bookingStatus}
            onChange={(e) => {
              setPage(1);
              setBookingStatus(e.target.value);
              startFetch();
            }}
            aria-label="Filter by booking status"
            className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-red-500/50 focus:outline-none"
          >
            <option value="all">All Booking Statuses</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={paymentStatus}
            onChange={(e) => {
              setPage(1);
              setPaymentStatus(e.target.value);
              startFetch();
            }}
            aria-label="Filter by payment status"
            className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-red-500/50 focus:outline-none"
          >
            <option value="all">All Payment Statuses</option>
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setPage(1);
              setReportedOnly((prev) => !prev);
              startFetch();
            }}
            aria-pressed={reportedOnly}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              reportedOnly
                ? "border-red-500 bg-red-600/20 text-red-300"
                : "border-white/10 bg-neutral-950 text-neutral-300 hover:border-red-500/40"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Reported / Flagged Only
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-neutral-300 transition hover:border-red-500/40 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
        <p className="mt-3 text-xs text-neutral-500">
          {total} booking{total === 1 ? "" : "s"} found
        </p>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              startFetch();
              setAttempt((a) => a + 1);
            }}
            className="shrink-0 rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold hover:bg-red-600/20"
          >
            Retry
          </button>
        </div>
      )}

      {/* Platform-wide ledger — a dense table, deliberately unlike the
          manager portal's request cards. */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950/80 p-4">
        <table className="w-full min-w-[1020px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-neutral-400">
              <th className="pb-3 pr-4">Booking</th>
              <th className="pb-3 pr-4">Customer</th>
              <th className="pb-3 pr-4">Manager</th>
              <th className="pb-3 pr-4">Event</th>
              <th className="pb-3 pr-4">Guests</th>
              <th className="pb-3 pr-4">Amount</th>
              <th className="pb-3 pr-4">Payment</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              Array.from({ length: 5 }, (_, i) => (
                <tr key={i}>
                  {Array.from({ length: 9 }, (_, c) => (
                    <td key={c} className="py-4 pr-4">
                      <div className="h-4 animate-pulse rounded bg-neutral-800" />
                    </td>
                  ))}
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-neutral-400">
                  <Search className="mx-auto mb-3 h-8 w-8 text-red-500/60" />
                  No bookings match the current filters.
                </td>
              </tr>
            ) : (
              items.map((b) => (
                <tr key={b.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-white">{b.bookingRef}</p>
                    <p className="text-xs text-neutral-400">{b.packageName}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="text-white">{b.customerName}</p>
                    <p className="text-xs text-neutral-400">{b.customerEmail}</p>
                  </td>
                  <td className="py-3 pr-4 text-neutral-300">{b.managerName}</td>
                  <td className="py-3 pr-4">
                    <p className="text-neutral-200">{b.eventType || "—"}</p>
                    <p className="flex items-center gap-1 text-xs text-neutral-400">
                      {formatDate(b.eventDate)}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-neutral-500">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{b.eventLocation || "TBC"}</span>
                    </p>
                  </td>
                  <td className="py-3 pr-4 tabular-nums text-neutral-300">{b.guestCount}</td>
                  <td className="py-3 pr-4 font-semibold text-white tabular-nums">
                    {formatAmount(b.totalAmount, b.currency)}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge status={paymentLabel(b.paymentStatus)} />
                      {b.awaitingPayment && <AwaitingPaymentBadge />}
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={b.bookingStatus}
                      onChange={(e) =>
                        setPendingStatusChange({ booking: b, nextStatus: e.target.value })
                      }
                      aria-label={`Booking status for ${b.bookingRef}`}
                      className="rounded-lg border border-white/10 bg-black px-2 py-1 text-xs text-white focus:border-red-500/50 focus:outline-none"
                    >
                      {BOOKING_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                      {/* Keep a non-standard legacy value visible rather than
                          silently rewriting it in the control. */}
                      {!(BOOKING_STATUSES as readonly string[]).includes(b.bookingStatus) && (
                        <option value={b.bookingStatus}>{b.bookingStatus}</option>
                      )}
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void openDetail(b.id)}
                      aria-label={`View booking ${b.bookingRef}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1.5 text-xs text-neutral-300 transition hover:border-red-500/40 hover:text-white"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <PaginationBar
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={(next) => {
            startFetch();
            setPage(next);
          }}
        />
      </div>

      {/* Detail modal — package information + transaction history + tools */}
      <Modal
        open={Boolean(detail) || detailLoading}
        title={detail ? `Booking ${detail.bookingRef}` : "Loading booking…"}
        onClose={() => {
          setDetail(null);
          setDetailLoading(false);
        }}
      >
        {detailLoading && !detail && (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading booking details…
          </div>
        )}
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-2 sm:grid-cols-2">
              <DetailField label="Customer">
                {detail.customerName}
                <span className="block text-xs font-normal text-neutral-500">
                  {detail.customerEmail}
                </span>
              </DetailField>
              <DetailField label="Assigned manager">
                {detail.managerName}
                {detail.managerEmail && (
                  <span className="block text-xs font-normal text-neutral-500">
                    {detail.managerEmail}
                  </span>
                )}
              </DetailField>
              <DetailField label="Event type">{detail.eventType || "—"}</DetailField>
              <DetailField label="Event date">{formatDate(detail.eventDate)}</DetailField>
              <DetailField label="Location">{detail.eventLocation || "TBC"}</DetailField>
              <DetailField label="Guest count">{detail.guestCount}</DetailField>
              <DetailField label="Total booking amount">
                {formatAmount(detail.totalAmount, detail.currency)}
              </DetailField>
              <DetailField label="Created">{formatDateTime(detail.createdAt)}</DetailField>
              <DetailField label="Booking status">
                <StatusBadge status={detail.bookingStatus} />
              </DetailField>
              <DetailField label="Payment status">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={paymentLabel(detail.paymentStatus)} />
                  {detail.awaitingPayment && <AwaitingPaymentBadge />}
                </div>
              </DetailField>
            </div>

            {/* Package information */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Selected package
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <p>
                  <span className="text-neutral-400">Package:</span>{" "}
                  {String(detail.packageSnapshot.name ?? "—")}
                </p>
                <p>
                  <span className="text-neutral-400">Fixed price / person:</span>{" "}
                  {formatAmount(
                    Number(detail.packageSnapshot.pricePerPerson ?? 0),
                    detail.currency,
                  )}
                </p>
                <p>
                  <span className="text-neutral-400">Category:</span>{" "}
                  {String(detail.packageSnapshot.categoryName ?? "—")}
                </p>
                <p>
                  <span className="text-neutral-400">Minimum guests:</span>{" "}
                  {String(detail.packageSnapshot.minGuestCount ?? "—")}
                </p>
              </div>
            </div>

            {detail.specialInstructions && (
              <div className="rounded-xl border border-white/10 p-3 text-xs text-neutral-300">
                <strong className="text-white">Special instructions:</strong>{" "}
                {detail.specialInstructions}
              </div>
            )}
            {detail.rejectionReason && (
              <div className="rounded-xl border border-white/10 p-3 text-xs text-neutral-300">
                <strong className="text-white">Rejection reason:</strong>{" "}
                {detail.rejectionReason}
              </div>
            )}
            {detail.reported && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                <strong>Reported booking</strong>
                {detail.reportReason ? <> — {detail.reportReason}</> : null}
              </div>
            )}

            {/* Transaction history */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Transaction history
              </p>
              {detail.transactions.length === 0 ? (
                <p className="mt-2 text-xs text-neutral-500">
                  No payment attempts recorded yet. Payment unlocks only after the event is
                  marked Completed.
                </p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-neutral-500">
                        <th className="pb-2 pr-3">Transaction</th>
                        <th className="pb-2 pr-3">Amount</th>
                        <th className="pb-2 pr-3">Method</th>
                        <th className="pb-2 pr-3">Status</th>
                        <th className="pb-2">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {detail.transactions.map((t) => (
                        <tr key={t.id}>
                          <td className="py-2 pr-3 font-mono text-[11px] text-neutral-300">
                            {t.transactionId || t.id}
                          </td>
                          <td className="py-2 pr-3 tabular-nums text-white">
                            {formatAmount(t.amount, t.currency)}
                          </td>
                          <td className="py-2 pr-3 text-neutral-400">{t.paymentMethod}</td>
                          <td className="py-2 pr-3">
                            <StatusBadge status={t.status} />
                          </td>
                          <td className="py-2 text-neutral-400">
                            {t.paidAt ? formatDateTime(t.paidAt) : formatDateTime(t.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Investigation note */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Admin investigation note
              </p>
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Record findings for reported, suspicious or fraudulent activity…"
                className="mt-2 w-full rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:border-red-500/50 focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-[11px] text-neutral-600">{noteDraft.length}/500</span>
                <button
                  type="button"
                  disabled={
                    savingNote ||
                    !(BOOKING_STATUSES as readonly string[]).includes(detail.bookingStatus)
                  }
                  onClick={() => void saveNote()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingNote ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Save note
                </button>
              </div>
            </div>

            <p className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-950/20 p-3 text-[11px] leading-relaxed text-amber-200/90">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              Payment status cannot be changed from here — it only changes when the backend
              verifies the Stripe payment.
            </p>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(pendingStatusChange)}
        title="Update Booking Status"
        message={`Change booking ${pendingStatusChange?.booking.bookingRef} status to "${pendingStatusChange?.nextStatus}"?`}
        confirmLabel="Update Status"
        loading={saving}
        onConfirm={() => void confirmStatusChange()}
        onCancel={() => setPendingStatusChange(null)}
      />
    </div>
  );
}
