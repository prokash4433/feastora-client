import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Inline form message (FR-011/FR-015 — success and error feedback): red for
 * failures, green for success, neutral for informational notes (e.g. the
 * password-reset limitation, OPEN-08).
 */
interface AuthAlertProps {
  kind: "error" | "success" | "info";
  children: React.ReactNode;
}

const STYLES: Record<AuthAlertProps["kind"], string> = {
  error: "border-red-500/40 bg-red-600/10 text-red-300",
  success: "border-emerald-500/40 bg-emerald-600/10 text-emerald-300",
  info: "border-white/15 bg-white/5 text-neutral-300",
};

const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
} as const;

export function AuthAlert({ kind, children }: AuthAlertProps) {
  const Icon = ICONS[kind];
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm leading-relaxed",
        STYLES[kind],
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
