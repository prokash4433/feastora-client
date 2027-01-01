"use client";

import { useEffect, useRef } from "react";
import { SendHorizonal, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/** Longest message the API accepts — mirrored so the counter is honest. */
const MAX_LENGTH = 4_000;

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  /** Locks the whole field (used while a reply is in flight). */
  disabled?: boolean;
  /**
   * Blocks sending without locking the field, so a customer can keep
   * typing the next message while the assistant is answering.
   */
  sendDisabled?: boolean;
  /** Refs the field so the container can focus it when the window opens. */
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  /** Optional toggle for the floating suggested-questions panel. */
  onToggleSuggestions?: () => void;
  suggestionsOpen?: boolean;
  hasSuggestions?: boolean;
}

/**
 * Message composer for the CaterPro Assistant (FR-090).
 *
 * Single-line auto-growing textarea: Enter sends, Shift+Enter inserts a
 * newline, the send button mirrors that behaviour, and sending is locked
 * while a reply is in flight so a double-submit can never happen.
 */
export function ChatInput({
  value,
  onChange,
  onSend,
  disabled = false,
  sendDisabled = false,
  inputRef,
  onToggleSuggestions,
  suggestionsOpen = false,
  hasSuggestions = false,
}: ChatInputProps) {
  const localRef = useRef<HTMLTextAreaElement | null>(null);
  const ref = inputRef ?? localRef;

  // Grow with the content, then collapse back when it is cleared.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.style.height = "0px";
    node.style.height = `${Math.min(node.scrollHeight, 128)}px`;
  }, [value, ref]);

  const canSend = value.trim().length > 0 && !disabled && !sendDisabled;

  return (
    <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-neutral-900/90 p-2 transition-colors duration-200 focus-within:border-red-500/60">
      <label htmlFor="caterpro-chat-input" className="sr-only">
        Message CaterPro Assistant
      </label>
      <textarea
        id="caterpro-chat-input"
        ref={ref}
        rows={1}
        value={value}
        maxLength={MAX_LENGTH}
        placeholder="Ask about packages, menus, booking…"
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (canSend) onSend();
          }
        }}
        className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-relaxed text-white placeholder:text-neutral-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      />

      {hasSuggestions && onToggleSuggestions && (
        <button
          type="button"
          onClick={onToggleSuggestions}
          aria-label="Suggested Questions"
          aria-expanded={suggestionsOpen}
          title="Suggested Questions"
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60",
            suggestionsOpen
              ? "border-red-500/50 bg-red-600/20 text-red-400"
              : "border-white/10 bg-neutral-800/80 text-neutral-400 hover:border-white/20 hover:text-white",
          )}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        onClick={onSend}
        disabled={!canSend}
        aria-label="Send message"
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200",
          canSend
            ? "bg-red-600 text-white shadow-[0_8px_18px_-10px_rgba(220,38,38,0.9)] hover:bg-red-700"
            : "cursor-not-allowed bg-neutral-800 text-neutral-500",
        )}
      >
        <SendHorizonal className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
