"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw, UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";
import {
  managerBookings,
  updateEventStatus,
  type BookingCreatedRecord,
} from "@/services/booking.service";

const EVENT_TABS = ["Upcoming", "Ongoing", "Completed"] as const;
const NEXT_STATUS: Record<
  string,
  "Preparation" | "In Progress" | "Completed" | undefined
> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
};

export default function ManagerEventsPage() {
  const [activeTab, setActiveTab] = useState<(typeof EVENT_TABS)[number]>("Upcoming");
  const [bookings, setBookings] = useState<BookingCreatedRecord[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);
  const [failedAction, setFailedAction] = useState<{
    id: string;
    next: "Preparation" | "In Progress" | "Completed";
  } | null>(null);
  /** Mirrors `busyId` so a background refresh can never revert a live update. */
  const busyIdRef = useRef<string | null>(null);
  /** Keeps event progress in sync with decisions taken in other tabs. */
  const tick = useAutoRefresh();

  useEffect(() => {
    const controller = new AbortController();
    // No `.catch(() => [])` on purpose — a failed request must surface as an
    // error state instead of rendering an empty "no events" list as real data.
    managerBookings(controller.signal)
      .then((data) => {
        // A status transition is in flight — this snapshot may predate it.
        if (busyIdRef.current !== null) {
          setLoading(false);
          return;
        }
        setBookings(data);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load events.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt, tick]);

  const filtered = bookings.filter((b) => {
    const s = b.bookingStatus as string;
    if (activeTab === "Upcoming") return s === "Confirmed";
    if (activeTab === "Ongoing") return s === "Preparation" || s === "In Progress";
    return s === "Completed";
  });

  const handleAdvance = async (
    id: string,
    next: "Preparation" | "In Progress" | "Completed",
  ) => {
    setBusyId(id);
    busyIdRef.current = id;
    setActionError(null);
    try {
      const updated = await updateEventStatus(id, next);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      setFailedAction(null);
    } catch (err: unknown) {
      // Surface the failure with a retry instead of leaving the row silently
      // in its old status as if the update had succeeded.
      setActionError(
        err instanceof Error ? err.message : "Could not update the event status.",
      );
      setFailedAction({ id, next });
    } finally {
      setBusyId(null);
      busyIdRef.current = null;
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
        <div className="h-8 w-72 rounded bg-neutral-900" />
        <div className="h-12 rounded-xl border border-white/10 bg-neutral-950" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-44 rounded-2xl border border-white/10 bg-neutral-950" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-red-500/30 bg-red-950/20 p-8 text-center">
        <p className="text-base font-semibold text-white">Could not load events</p>
        <p className="mt-2 text-sm text-neutral-400">{error}</p>
        <button
          type="button"
          onClick={() => {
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

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-white">
          Manage Confirmed Events
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          Track and update event progress: Confirmed → Preparation → In Progress → Completed.
        </p>
      </div>

      {actionError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-950/30 px-4 py-3">
          <p className="text-xs text-red-300">{actionError}</p>
          <button
            type="button"
            disabled={busyId !== null || !failedAction}
            onClick={() => {
              if (failedAction) void handleAdvance(failedAction.id, failedAction.next);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-600/20 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-600/30 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {EVENT_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={cn(
              "rounded-xl px-4 py-2 text-xs font-semibold transition-colors",
              activeTab === tab
                ? "bg-red-600 text-white"
                : "text-neutral-400 hover:bg-white/[0.05] hover:text-white",
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-neutral-950 p-12 text-center">
          <UtensilsCrossed className="mx-auto h-9 w-9 text-red-500/70" />
          <p className="mt-3 text-sm font-medium text-neutral-300">
            No {activeTab.toLowerCase()} events right now.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((b) => {
            const next = NEXT_STATUS[b.bookingStatus as string];
            return (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-neutral-950 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-lg font-semibold text-white">
                      {b.packageSnapshot?.name}
                    </h3>
                    <span className="rounded-full border border-red-500/30 bg-red-600/15 px-2.5 py-0.5 text-xs font-semibold text-red-300">
                      {b.bookingStatus}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-400">
                    {b.customerName} ({b.customerEmail}) · {b.guestCount} guests
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">
                    {b.eventDate.slice(0, 10)} · {b.eventLocation}
                  </p>
                </div>

                {next && (
                  <button
                    type="button"
                    disabled={busyId === b.id}
                    onClick={() => handleAdvance(b.id, next)}
                    className="mt-4 w-full rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                  >
                    Mark as {next}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
