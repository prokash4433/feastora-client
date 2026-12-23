"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ManagerBookingDetailsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <Link
        href="/dashboard/manager/bookings"
        className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Booking Requests
      </Link>

      <div className="rounded-2xl border border-white/10 bg-neutral-950 p-8 text-center">
        <p className="text-base font-semibold text-white">Booking Details</p>
        <p className="mt-2 text-xs text-neutral-400">
          Detailed booking inspection and Accept / Reject actions will load here when a booking is selected.
        </p>
      </div>
    </div>
  );
}
