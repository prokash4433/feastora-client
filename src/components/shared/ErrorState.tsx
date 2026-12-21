import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/shared/Button";

/**
 * Error state with a retry action for failed API requests (FR-101).
 * The message shown is the user-facing one already mapped by the service.
 */
export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this right now. Please try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-red-500/25 bg-red-950/20 px-6 py-14 text-center"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-red-500/30 bg-red-950/40">
        <AlertTriangle className="h-5 w-5 text-red-400" aria-hidden="true" />
      </span>
      <h3 className="font-heading text-lg font-semibold text-white">{title}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-neutral-400">{description}</p>
      {onRetry && (
        <Button
          type="button"
          onClick={onRetry}
          className="mt-1 bg-red-600 px-5 font-semibold text-white hover:bg-red-700"
        >
          <RotateCcw aria-hidden="true" /> Retry
        </Button>
      )}
    </div>
  );
}
