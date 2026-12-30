"use client";

import { ChefHat } from "lucide-react";
import { useReducedMotion } from "motion/react";

/**
 * First-reply loading state for the chat window (FR-090).
 *
 * Shown in place of the typing dots when the conversation is still empty
 * (or was just cleared): the assistant avatar next to three pulsing lines
 * reads better in a blank transcript than a lone bubble. Purely decorative
 * — reduced motion turns the pulse off.
 */
export function ChatLoadingState() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="flex items-start gap-2.5"
      role="status"
      aria-label="CaterPro Assistant is thinking"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-red-500/40 bg-gradient-to-br from-red-600 to-red-800 shadow-[0_6px_16px_-8px_rgba(220,38,38,0.9)]">
        <ChefHat className="h-4 w-4 text-white" />
      </span>

      <div className="w-full max-w-56 space-y-2.5 rounded-2xl rounded-bl-md border border-white/10 bg-neutral-900/90 px-4 py-3.5">
        {[100, 78, 54].map((width) => (
          <span
            key={width}
            className={`block h-2 rounded-full bg-neutral-600 motion-reduce:animate-none ${
              reduceMotion ? "" : "animate-pulse"
            }`}
            style={{ width: `${width}%` }}
          />
        ))}
      </div>
      <span className="sr-only">CaterPro Assistant is thinking…</span>
    </div>
  );
}
