"use client";

import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface SuggestedPromptsProps {
  prompts: readonly string[];
  onSelect: (prompt: string) => void;
  disabled?: boolean;
}

/**
 * Starter questions shown above the composer (FR-090, FR-093).
 *
 * Each chip inserts its text into the composer rather than sending it
 * outright, so a customer can edit before committing — one less way to
 * waste a Gemini round-trip on a mistyped brief.
 */
export function SuggestedPrompts({
  prompts,
  onSelect,
  disabled = false,
}: SuggestedPromptsProps) {
  if (prompts.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <span className="flex items-center gap-1.5 pr-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
        <Sparkles className="h-3 w-3 text-red-500" aria-hidden="true" />
        Try
      </span>
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(prompt)}
          className={cn(
            "rounded-full border border-red-500/30 bg-red-500/[0.06] px-3 py-1.5 text-left text-xs font-medium text-red-100 transition-all duration-200",
            "hover:border-red-500/70 hover:bg-red-500/15 hover:text-white",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
