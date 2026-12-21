import { Loader2 } from "lucide-react";

/**
 * Spinner loader used while data is in flight (FR-100 — loading states).
 * Announced politely to screen readers via `role="status"`.
 */
export function Loader({
  label = "Loading…",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 py-16 ${className}`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-red-500" aria-hidden="true" />
      <p className="text-sm text-neutral-400">{label}</p>
    </div>
  );
}
