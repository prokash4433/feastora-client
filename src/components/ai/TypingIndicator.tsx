"use client";

import { ChefHat } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Assistant "typing" bubble shown while a reply is on its way (FR-090).
 *
 * Three dots on the Feastora black/red identity: the assistant avatar plus
 * a staggered bounce. Animation is disabled entirely when the customer
 * prefers reduced motion.
 */
export function TypingIndicator() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="flex items-end gap-2.5" aria-hidden="true">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-red-500/40 bg-gradient-to-br from-red-600 to-red-800 shadow-[0_6px_16px_-8px_rgba(220,38,38,0.9)]">
        <ChefHat className="h-4 w-4 text-white" />
      </span>

      <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/10 bg-neutral-900/90 px-4 py-3">
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            className="h-1.5 w-1.5 rounded-full bg-red-400"
            animate={reduceMotion ? undefined : { opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: index * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      <span className="sr-only">CaterPro Assistant is typing…</span>
    </div>
  );
}
