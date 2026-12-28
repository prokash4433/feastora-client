import { cn } from "@/lib/utils";

/**
 * Booking lifecycle badge used by the MANAGER surfaces (FR-064, FR-066).
 *
 * Kept apart from `components/admin/AdminPrimitives#StatusBadge` on purpose:
 * the manager portal only ever renders the seven booking statuses it is
 * allowed to see and advance, while the admin portal renders the wider
 * platform vocabulary (payment states, Awaiting Payment, Flagged).
 */
const STATUS_STYLES: Record<string, string> = {
  Pending: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  Confirmed: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  Preparation: "border-violet-500/30 bg-violet-500/10 text-violet-300",
  "In Progress": "border-red-500/40 bg-red-600/20 text-red-200",
  Completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  Rejected: "border-red-500/30 bg-red-600/15 text-red-300",
  Cancelled: "border-neutral-500/40 bg-neutral-500/10 text-neutral-300",
};

export function BookingBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
        STATUS_STYLES[status] ?? "border-white/15 bg-white/[0.04] text-neutral-300",
      )}
    >
      {status}
    </span>
  );
}
