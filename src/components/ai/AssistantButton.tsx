"use client";

import { ChefHat, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AssistantButtonProps {
  open: boolean;
  onClick: () => void;
}

/**
 * Floating action button that opens/closes the CaterPro Assistant window
 * (FR-090). Fixed bottom-right, crimson glow, and a label pill that stays
 * readable on desktop while collapsing to the icon alone on phones.
 */
export function AssistantButton({ open, onClick }: AssistantButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-controls="caterpro-assistant-window"
      aria-label={open ? "Close CaterPro Assistant" : "Open CaterPro Assistant"}
      className={cn(
        "group fixed right-4 bottom-4 z-[60] flex items-center gap-2.5 rounded-full p-3.5 sm:right-6 sm:bottom-6",
        "bg-gradient-to-br from-red-600 to-red-800 text-white",
        "shadow-[0_16px_36px_-14px_rgba(220,38,38,0.95)] transition-all duration-300 ease-out",
        "hover:-translate-y-0.5 hover:from-red-500 hover:to-red-700",
        "hover:shadow-[0_20px_44px_-12px_rgba(220,38,38,1)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
        "active:translate-y-0 motion-reduce:transform-none",
        open && "rotate-0",
      )}
    >
      <span className="pointer-events-none absolute inset-0 -z-10 animate-ping rounded-full bg-red-500/30 motion-reduce:animate-none" />

      {open ? (
        <X className="h-6 w-6" aria-hidden="true" />
      ) : (
        <ChefHat className="h-6 w-6" aria-hidden="true" />
      )}

      <span className="hidden max-w-0 overflow-hidden text-sm font-semibold whitespace-nowrap transition-all duration-300 ease-out group-hover:max-w-40 group-focus-visible:max-w-40 sm:inline-block">
        CaterPro Assistant
      </span>
    </button>
  );
}
