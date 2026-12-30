"use client";

import Link from "next/link";
import { ChefHat, RefreshCw } from "lucide-react";
import { PackageRecommendationCard } from "@/components/ai/PackageRecommendationCard";
import { cn } from "@/lib/utils";
import type { ChatUiMessage } from "@/types/ai";

interface ChatMessageProps {
  message: ChatUiMessage;
  /** Replays the failed user message (only present on error bubbles). */
  onRetry?: () => void;
  disabled?: boolean;
}

/**
 * One transcript row of the CaterPro Assistant (FR-090).
 *
 * Three shapes: the customer's message (right, crimson), the assistant's
 * answer (left, dark, with avatar) and a failure bubble carrying a Retry
 * action. Assistant turns may also render verified package cards and menu
 * suggestions — both arrays come straight from the API response, so this
 * component only lays out data it was given.
 */
export function ChatMessage({ message, onRetry, disabled = false }: ChatMessageProps) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md border border-red-500/40 bg-gradient-to-br from-red-600 to-red-700 px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words text-white shadow-[0_10px_24px_-16px_rgba(220,38,38,0.9)]">
          {message.content}
        </div>
      </div>
    );
  }

  if (message.error) {
    return (
      <div className="flex items-start gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-red-500/40 bg-neutral-900">
          <ChefHat className="h-4 w-4 text-red-400" aria-hidden="true" />
        </span>
        <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-red-500/50 bg-red-500/[0.08] px-3.5 py-2.5">
          <p className="text-sm leading-relaxed break-words text-red-100">
            {message.content}
          </p>
          {message.retryText && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={disabled}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-red-500/60 bg-red-600/20 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-red-600/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-red-500/40 bg-gradient-to-br from-red-600 to-red-800 shadow-[0_6px_16px_-8px_rgba(220,38,38,0.9)]">
        <ChefHat className="h-4 w-4 text-white" aria-hidden="true" />
      </span>

      <div className="min-w-0 max-w-[85%] space-y-3">
        {message.content && (
          <div className="rounded-2xl rounded-bl-md border border-white/10 bg-neutral-900/90 px-3.5 py-2.5 text-sm leading-relaxed break-words text-neutral-100">
            {message.content}
          </div>
        )}

        {message.packages && message.packages.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Recommended packages
            </p>
            <div className="space-y-2.5">
              {message.packages.map((pkg) => (
                <PackageRecommendationCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </div>
        )}

        {message.menuSuggestions && message.menuSuggestions.length > 0 && (
          <div className="rounded-xl border border-white/10 bg-neutral-950/80 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Menu ideas
            </p>
            <ul className="mt-2 space-y-1.5">
              {message.menuSuggestions.map((suggestion) => (
                <li
                  key={`${suggestion.packageId}:${suggestion.itemName}`}
                  className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs"
                >
                  <span className="font-medium text-white">{suggestion.itemName}</span>
                  <span className="text-neutral-500">· {suggestion.course}</span>
                  <Link
                    href={`/packages/${suggestion.packageId}`}
                    className={cn(
                      "text-red-400 underline decoration-red-500/40 underline-offset-2",
                      "transition-colors duration-200 hover:text-red-300",
                    )}
                  >
                    {suggestion.packageName}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">
              All dishes above are real menu items included with the package shown.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
