import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

/**
 * Friendly empty state shown when a list or table has no data
 * (FR-111, and the "no packages match" state of FR-034).
 */
export function EmptyState({
  title = "Nothing here yet",
  description,
  action,
  className = "",
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-neutral-950/60 px-6 py-14 text-center ${className}`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-neutral-900">
        <Inbox className="h-5 w-5 text-neutral-500" aria-hidden="true" />
      </span>
      <h3 className="font-heading text-lg font-semibold text-white">{title}</h3>
      {description && (
        <p className="max-w-sm text-sm leading-relaxed text-neutral-400">{description}</p>
      )}
      {action}
    </div>
  );
}
