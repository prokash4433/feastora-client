"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function FeastoraSpinner({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dims =
    size === "sm" ? "h-4 w-4" : size === "lg" ? "h-10 w-10" : "h-6 w-6";
  return (
    <Loader2
      className={cn("animate-spin text-red-500", dims, className)}
      aria-hidden="true"
    />
  );
}

export function PageLoader({ message = "Loading Feastora..." }: { message?: string }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <div className="relative flex size-14 items-center justify-center rounded-2xl border border-red-500/30 bg-gradient-to-br from-red-600/20 to-black shadow-[0_0_30px_-8px_rgba(220,38,38,0.6)]">
        <FeastoraSpinner size="md" />
      </div>
      <p className="text-sm font-medium tracking-wide text-neutral-300">{message}</p>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-white/10 bg-neutral-900/70"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-2xl border border-white/10 bg-neutral-900/70" />
        <div className="h-72 animate-pulse rounded-2xl border border-white/10 bg-neutral-900/70" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-neutral-900/70" />
    </div>
  );
}

export function PaymentProcessingOverlay({
  open,
  message = "Processing Payment...",
}: {
  open: boolean;
  message?: string;
}) {
  if (!open) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-neutral-950 p-8 text-center shadow-[0_25px_60px_-15px_rgba(220,38,38,0.5)]">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl border border-red-500/30 bg-red-600/15">
          <FeastoraSpinner size="lg" />
        </div>
        <h2 className="font-heading text-xl font-bold text-white">{message}</h2>
        <p className="mt-2 text-sm text-neutral-300">
          Please do not refresh or close this page while we securely confirm your
          transaction with Stripe.
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs text-neutral-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          256-bit Encrypted Checkout
        </div>
      </div>
    </div>
  );
}

export function NavigationProgressBar() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    setProgress(45);
    const t1 = setTimeout(() => setProgress(85), 120);
    const t2 = setTimeout(() => {
      setProgress(100);
      setTimeout(() => setVisible(false), 180);
    }, 320);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5 bg-transparent"
    >
      <div
        style={{ width: `${progress}%` }}
        className="h-full bg-gradient-to-r from-red-600 via-red-400 to-amber-400 transition-all duration-200 ease-out"
      />
    </div>
  );
}
