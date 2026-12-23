"use client";

import { useEffect, useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";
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

  useEffect(() => {
    const controller = new AbortController();
    managerBookings(controller.signal)
      .then((data) => setBookings(data))
      .catch(() => {});
    return () => controller.abort();
  }, []);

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
    try {
      const updated = await updateEventStatus(id, next);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
    } catch {
      /* ignore */
    } finally {
      setBusyId(null);
    }
  };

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
