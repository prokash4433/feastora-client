"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Loader2,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";
import { BookingBadge } from "@/components/dashboard/BookingBadge";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";
import { useDebounce } from "@/hooks/useDebounce";
import {
  decideBooking,
  listManagerBookings,
  updateEventStatus,
  type BookingCreatedRecord,
} from "@/services/booking.service";
import { formatAmount, formatDate } from "@/utils/format";

/**
 * `GET /dashboard/manager/bookings` — Manage Booking Requests (FR-064).
 *
 * The manager queue is shared: every authorized catering manager sees and
 * acts on every request, so nothing is hidden just because the package
 * belongs to somebody else. The endpoint is manager-only on the server
 * (`booking:read:managed`), and this page only ever calls that scoped API.
 * Deliberately separate from the admin portal:
 *   - NO platform-wide admin console, no manager/payment filters, no status
 *     console (those belong to `/dashboard/admin/bookings`);
 *   - NO price editing, quotations, negotiation or advance-payment actions
 *     (FR-065, FR-082) — the amount is displayed read-only;
 *   - NO payment control of any kind (FR-067) — payment status is not even
 *     rendered here, because a manager can never change it.
 *
 * The list refreshes itself (`useAutoRefresh`) so a request submitted by a
 * customer appears without a manual reload and a decision taken by another
 * manager converges here.
 */

const STATUS_OPTIONS = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
  "Rejected",
  "Cancelled",
] as const;

const PAGE_SIZE = 6;

/** Permitted forward transitions of the manager-owned workflow (FR-066). */
const NEXT_STEP: Record<
  string,
  { label: string; status: "Preparation" | "In Progress" | "Completed" }
> = {
  Confirmed: { label: "Start Preparation", status: "Preparation" },
  Preparation: { label: "Mark In Progress", status: "In Progress" },
  "In Progress": { label: "Mark Completed", status: "Completed" },
};

function Detail({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : undefined}>
      <dt className="text-[11px] uppercase tracking-wider text-neutral-500">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-medium text-neutral-200">{value}</dd>
    </div>
  );
}

export default function ManagerBookingsPage() {
  const [items, setItems] = useState<BookingCreatedRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [failedAction, setFailedAction] = useState<{
    id: string;
    run: () => Promise<BookingCreatedRecord>;
  } | null>(null);

  /** Monotonic id so a superseded response can never clobber a newer one. */
  const requestIdRef = useRef(0);
  /** Mirrors `busyId` so a background refresh can never revert a live action. */
  const busyIdRef = useRef<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);
  const tick = useAutoRefresh();

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++requestIdRef.current;
    listManagerBookings(
      {
        page,
        limit: PAGE_SIZE,
        ...(status !== "all" ? { status } : {}),
        ...(debouncedSearch.trim() ? { q: debouncedSearch.trim() } : {}),
      },
      controller.signal,
    )
      .then((res) => {
        if (requestId !== requestIdRef.current) return;
        // A decision is in flight: this snapshot may predate it, and applying
        // it would visually revert the row the manager just changed. The next
        // refresh (≤30s) picks the authoritative state up.
        if (busyIdRef.current !== null) {
          setLoading(false);
          return;
        }
        setItems(res.items);
        setTotalPages(res.pagination.totalPages);
        setTotal(res.pagination.total);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (requestId !== requestIdRef.current) return;
        setError(err instanceof Error ? err.message : "Could not load booking requests.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [page, status, debouncedSearch, attempt, tick]);

  /**
   * Every state change that re-triggers the effect above flips the loading
   * flag from the event handler, so the effect body itself only ever talks
   * to the API (no cascading renders on mount).
   */
  const startFetch = () => {
    setLoading(true);
    setError(null);
  };

  /** Apply a server response to the row in place (optimistic-free update). */
  const applyUpdate = (updated: BookingCreatedRecord) =>
    setItems((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));

  const runAction = async (
    id: string,
    run: () => Promise<BookingCreatedRecord>,
    failureLabel: string,
  ) => {
    setBusyId(id);
    busyIdRef.current = id;
    setActionError(null);
    try {
      const updated = await run();
      applyUpdate(updated);
      setFailedAction(null);
    } catch (err: unknown) {
      // Without this the row would silently keep its old status and the
      // manager would assume the action was saved.
      setActionError(
        err instanceof Error ? `${failureLabel}: ${err.message}` : `${failureLabel}.`,
      );
      setFailedAction({ id, run });
    } finally {
      setBusyId(null);
      busyIdRef.current = null;
    }
  };

  const handleDecision = (id: string, decision: "Confirmed" | "Rejected") =>
    runAction(
      id,
      () => decideBooking(id, decision),
      `Could not ${decision === "Confirmed" ? "accept" : "reject"} the request`,
    );

  const handleAdvance = (
    id: string,
    next: "Preparation" | "In Progress" | "Completed",
  ) => runAction(id, () => updateEventStatus(id, next), "Could not update the event status");

  if (loading && items.length === 0 && !error) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
        <div className="h-10 w-72 rounded-xl bg-neutral-900" />
        <div className="h-12 rounded-xl border border-white/10 bg-neutral-950" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-64 rounded-2xl border border-white/10 bg-neutral-950" />
          ))}
        </div>
      </div>
    );
  }

  if (error && items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-red-500/30 bg-red-950/20 p-8 text-center">
        <p className="text-base font-semibold text-white">Could not load requests</p>
        <p className="mt-2 text-sm text-neutral-400">{error}</p>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setLoading(true);
            setAttempt((a) => a + 1);
          }}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const hasFilters = status !== "all" || debouncedSearch.trim().length > 0;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-white">
          Manage Booking Requests
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-neutral-400">
          Every booking request submitted by customers appears here, whichever manager owns the
          package. Accept or reject based on availability, then track the event through to
          completion. Prices are fixed by the package and cannot be edited here.
        </p>
      </div>

      {actionError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-950/30 px-4 py-3">
          <p className="text-xs text-red-200">{actionError}</p>
          <button
            type="button"
            disabled={busyId !== null || !failedAction}
            onClick={() => {
              if (failedAction) void runAction(failedAction.id, failedAction.run, "Action failed");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-600/20 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-600/30 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200">
          {error}
        </p>
      )}

      {/* Manager-scoped toolbar: search + status only (no manager/payment
          filters — those belong to the admin portal). */}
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
            placeholder="Search customer, package, location..."
            aria-label="Search booking requests"
            className="w-72 rounded-xl border border-white/10 bg-neutral-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500 focus:border-red-500/50 focus:outline-none"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
            startFetch();
          }}
          aria-label="Filter by booking status"
          className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-red-500/50 focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setPage(1);
              setSearch("");
              setStatus("all");
              startFetch();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-neutral-300 transition hover:border-red-500/40 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
        <span className="ml-auto text-xs text-neutral-500">
          {total} request{total === 1 ? "" : "s"}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-neutral-950 p-12 text-center">
          <CalendarCheck className="mx-auto h-9 w-9 text-red-500/70" />
          <p className="mt-3 text-sm font-medium text-neutral-300">
            {hasFilters
              ? "No booking requests match your filters."
              : "No booking requests yet — new submissions appear here automatically."}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setSearch("");
                setStatus("all");
                startFetch();
              }}
              className="mt-4 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-neutral-300 hover:border-red-500/40 hover:text-white"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 lg:grid-cols-2 ${loading ? "opacity-60" : ""}`}
          aria-busy={loading}
        >
          {items.map((b) => {
            const next = NEXT_STEP[b.bookingStatus as string];
            const isPending = b.bookingStatus === "Pending";
            const busy = busyId === b.id;
            return (
              <article
                key={b.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-neutral-950 p-5 transition-colors hover:border-red-500/25"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {b.packageSnapshot?.image ? (
                        <img
                          src={b.packageSnapshot.image}
                          alt={b.packageSnapshot.name}
                          width={44}
                          height={44}
                          className="size-11 shrink-0 rounded-xl border border-white/10 object-cover"
                        />
                      ) : (
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-red-500/25 bg-red-600/10 text-red-400">
                          <Users className="h-4 w-4" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate font-heading text-base font-semibold text-white">
                          {b.packageSnapshot?.name || "Catering Package"}
                        </h3>
                        <p className="text-xs text-neutral-500">{b.bookingRef}</p>
                      </div>
                    </div>
                    <BookingBadge status={b.bookingStatus as string} />
                  </div>

                  <div className="mt-4 rounded-xl border border-white/[0.06] bg-black/50 px-3.5 py-2.5">
                    <p className="text-sm font-medium text-white">{b.customerName}</p>
                    <p className="text-xs text-neutral-500">{b.customerEmail}</p>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                    <Detail label="Event type" value={b.eventType || "Not specified"} />
                    <Detail label="Event date" value={formatDate(b.eventDate)} />
                    <Detail label="Guests" value={String(b.guestCount)} />
                    <Detail
                      label="Location"
                      value={b.eventLocation || "To be confirmed"}
                      wide
                    />
                    <Detail
                      label="Price / person"
                      value={formatAmount(
                        b.packageSnapshot?.pricePerPerson ?? 0,
                        b.packageSnapshot?.currency || b.currency,
                      )}
                    />
                    <div className="col-span-2 sm:col-span-1">
                      <dt className="text-[11px] uppercase tracking-wider text-neutral-500">
                        Total amount
                      </dt>
                      <dd className="mt-0.5 font-heading text-lg font-bold text-red-500 tabular-nums">
                        {formatAmount(b.totalAmount, b.currency)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <Link
                    href={`/dashboard/manager/bookings/${b.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 transition hover:text-white"
                  >
                    View details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <div className="flex flex-wrap items-center gap-2">
                    {isPending ? (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDecision(b.id, "Confirmed")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDecision(b.id, "Rejected")}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-600/15 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-600/25 disabled:opacity-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    ) : next ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleAdvance(b.id, next.status)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
                      >
                        {busy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ArrowRight className="h-3.5 w-3.5" />
                        )}
                        {next.label}
                      </button>
                    ) : (
                      <span className="text-xs text-neutral-600">No actions available</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {items.length > 0 && (
        <PaginationBar
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={(next) => {
            setLoading(true);
            setPage(next);
          }}
        />
      )}
    </div>
  );
}
