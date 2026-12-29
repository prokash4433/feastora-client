"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  AlertTriangle,
  ArrowLeft,
  Home,
  RefreshCw,
  ShieldAlert,
  WifiOff,
} from "lucide-react";

export function getFriendlyErrorMessage(err: unknown): string {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "You appear to be offline. Please check your internet connection and try again.";
  }
  if (err && typeof err === "object" && "status" in err) {
    const status = Number((err as { status: unknown }).status);
    if (status === 401) return "Your session has expired. Please sign in again.";
    if (status === 403) return "You do not have permission to perform this action.";
    if (status === 404) return "The requested resource could not be found.";
    if (status >= 500) {
      return "Our servers are experiencing a temporary issue. Please try again shortly.";
    }
  }
  if (err instanceof Error && err.message && !err.message.includes("Mongo")) {
    return err.message;
  }
  return "Something went wrong. Please try again.";
}

export function InlineErrorAlert({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
    >
      <div className="flex items-center gap-2.5">
        <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-600/20 px-3 py-1 text-xs font-semibold text-white transition hover:bg-red-600"
        >
          <RefreshCw className="h-3 w-3" />
          Retry
        </button>
      )}
    </div>
  );
}

export function ErrorStateView({
  code,
  title,
  description,
  onRetry,
  showDashboardLink = false,
}: {
  code: "404" | "403" | "500" | "network";
  title: string;
  description: string;
  onRetry?: () => void;
  showDashboardLink?: boolean;
}) {
  const Icon =
    code === "403"
      ? ShieldAlert
      : code === "network"
        ? WifiOff
        : AlertTriangle;

  return (
    <main className="flex min-h-[75vh] flex-1 items-center justify-center bg-gradient-to-b from-black via-[#190303] to-black px-4 py-16 text-white">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-lg rounded-3xl border border-white/10 bg-neutral-950/90 p-8 text-center shadow-[0_25px_60px_-15px_rgba(220,38,38,0.35)] sm:p-10"
      >
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl border border-red-500/30 bg-red-600/15 text-red-400">
          <Icon className="h-8 w-8" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-red-400">
          {code === "network" ? "Connection Issue" : `Error ${code}`}
        </p>
        <h1 className="mt-2 font-heading text-2xl font-bold text-white sm:text-3xl">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-400">
          {description}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          )}
          {showDashboardLink && (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition hover:border-red-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition hover:border-red-400"
          >
            <Home className="h-3.5 w-3.5" />
            Return Home
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
