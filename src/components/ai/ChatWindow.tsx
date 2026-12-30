"use client";

import { useEffect, useRef } from "react";
import { Eraser, ShieldCheck, X } from "lucide-react";
import { ChatInput } from "@/components/ai/ChatInput";
import { ChatLoadingState } from "@/components/ai/ChatLoadingState";
import { ChatMessage } from "@/components/ai/ChatMessage";
import { SuggestedPrompts } from "@/components/ai/SuggestedPrompts";
import { TypingIndicator } from "@/components/ai/TypingIndicator";
import type { ChatUiMessage } from "@/types/ai";

interface ChatWindowProps {
  messages: readonly ChatUiMessage[];
  pending: boolean;
  input: string;
  prompts: readonly string[];
  onInputChange: (value: string) => void;
  onSend: () => void;
  onRetry: () => void;
  onClear: () => void;
  onClose: () => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

/**
 * The CaterPro Assistant chat window (FR-090, FR-093).
 *
 * Presentational shell around the transcript: header with brand + status
 * and the clear/close actions, a scrollable message list that sticks to
 * the newest turn, and a footer holding the starter prompts and composer.
 * All conversation state lives in `CaterProAssistant`.
 */
export function ChatWindow({
  messages,
  pending,
  input,
  prompts,
  onInputChange,
  onSend,
  onRetry,
  onClear,
  onClose,
  inputRef,
}: ChatWindowProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isFirstReply = pending && messages.filter((m) => !m.error).length <= 1;

  // Stick to the newest turn whenever the transcript or pending state moves.
  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages.length, pending]);

  return (
    <section
      id="caterpro-assistant-window"
      role="dialog"
      aria-label="CaterPro Assistant chat"
      className="fixed inset-x-4 bottom-24 z-[60] flex h-[min(78vh,640px)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/95 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95),0_0_60px_-30px_rgba(220,38,38,0.55)] backdrop-blur-xl sm:inset-x-auto sm:right-6 sm:w-[420px] sm:bottom-24"
    >
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="flex items-center gap-3 border-b border-white/10 bg-gradient-to-r from-red-950/70 via-neutral-950 to-neutral-950 px-4 py-3">
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-red-500/50 bg-gradient-to-br from-red-600 to-red-800 shadow-[0_8px_20px_-10px_rgba(220,38,38,0.95)]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5 text-white"
            aria-hidden="true"
          >
            <path
              d="M6 13.5V17a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3.5M6 13.5A3.5 3.5 0 0 1 7.2 6.7a4.6 4.6 0 0 1 8.5 1.6A3.4 3.4 0 0 1 18 13.5M6 13.5h12M9.5 10.5h5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-black bg-emerald-500" />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="font-heading truncate text-base font-semibold text-white">
            CaterPro Assistant
          </h2>
          <p className="flex items-center gap-1.5 text-[11px] text-neutral-400">
            <span
              className="h-1.5 w-1.5 rounded-full bg-emerald-500"
              aria-hidden="true"
            />
            {pending ? "Typing…" : "Online · answers from live package data"}
          </p>
        </div>

        <button
          type="button"
          onClick={onClear}
          aria-label="Clear conversation"
          title="Clear conversation"
          className="rounded-lg p-2 text-neutral-400 transition-colors duration-200 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60"
        >
          <Eraser className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          title="Close"
          className="rounded-lg p-2 text-neutral-400 transition-colors duration-200 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      {/* ── Transcript ─────────────────────────────────────────── */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-4 overflow-y-auto px-4 py-4 [scrollbar-width:thin]"
        aria-live="polite"
        aria-busy={pending}
      >
        {messages.length === 0 && !pending && (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-neutral-900">
              <ChefHatOutline />
            </span>
            <p className="font-heading text-sm font-semibold text-white">
              No conversation yet
            </p>
            <p className="text-xs leading-relaxed text-neutral-500">
              Ask about packages, menus, booking or payment to get started.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            message={message}
            onRetry={onRetry}
            disabled={pending}
          />
        ))}

        {pending && (isFirstReply ? <ChatLoadingState /> : <TypingIndicator />)}
      </div>

      {/* ── Composer ───────────────────────────────────────────── */}
      <footer className="space-y-3 border-t border-white/10 bg-neutral-950/80 px-4 py-3">
        {!pending && (
          <SuggestedPrompts
            prompts={prompts}
            onSelect={(prompt) => {
              onInputChange(prompt);
              inputRef.current?.focus();
            }}
            disabled={pending}
          />
        )}

        <ChatInput
          value={input}
          onChange={onInputChange}
          onSend={onSend}
          sendDisabled={pending}
          inputRef={inputRef}
        />

        <p className="flex items-center justify-center gap-1.5 text-[10px] text-neutral-600">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          AI can make mistakes — prices and availability are confirmed from our catalogue.
        </p>
      </footer>
    </section>
  );
}

/** Small outline chef hat used by the empty state (kept inline to match the header stroke). */
function ChefHatOutline() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-6 w-6 text-neutral-500"
      aria-hidden="true"
    >
      <path
        d="M6 13.5V17a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3.5M6 13.5A3.5 3.5 0 0 1 7.2 6.7a4.6 4.6 0 0 1 8.5 1.6A3.4 3.4 0 0 1 18 13.5M6 13.5h12M9.5 10.5h5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
