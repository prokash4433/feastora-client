"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AssistantButton } from "@/components/ai/AssistantButton";
import { ChatWindow } from "@/components/ai/ChatWindow";
import { chat, friendlyAssistantError } from "@/services/ai.service";
import type { ChatTurn, ChatUiMessage } from "@/types/ai";

/**
 * CaterPro Assistant — the floating chat widget (FR-090–FR-093).
 *
 * Owns the whole conversation lifecycle:
 *  - local-only transcript (nothing is persisted server-side; the API keeps
 *    no history, so one customer's chat can never leak to another),
 *  - history trimmed before every request, with the local greeting and any
 *    error bubbles excluded from what is sent back to Gemini,
 *  - `context.packageId` derived from the route so "what's included?"
 *    answers describe the package the customer is actually viewing,
 *  - friendly failure handling with a one-click retry of the failed turn.
 *
 * Mounted once in `src/app/layout.tsx`.
 */
export function CaterProAssistant() {
  return (
    <Suspense fallback={null}>
      <CaterProAssistantInner />
    </Suspense>
  );
}

function CaterProAssistantInner() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatUiMessage[]>(() => [welcomeMessage()]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);

  const pendingRef = useRef(false);
  const idRef = useRef(0);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const nextId = () => {
    idRef.current += 1;
    return `msg-${idRef.current}`;
  };

  /** `/packages/<objectId>` → the package the customer is looking at. */
  const packageId = useMemo(() => {
    const match = pathname?.match(/^\/packages\/([0-9a-fA-F]{24})(?:\/|$)/);
    return match?.[1];
  }, [pathname]);

  // Focus the composer whenever the window opens.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Escape closes the widget (it is a popover, not a modal).
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  /**
   * Run one assistant turn against `base` (the transcript INCLUDING the
   * user turn for this question). Shared by send and retry so both build
   * history identically.
   */
  const runChat = useCallback(
    async (base: ChatUiMessage[], userText: string) => {
      pendingRef.current = true;
      setPending(true);

      const assistantId = nextId();
      const history: ChatTurn[] = base
        // The greeting and failure bubbles are UI-only, never conversation.
        .filter((message) => !message.ephemeral && !message.error)
        .map((message) => ({ role: message.role, content: message.content }));

      try {
        const response = await chat(history, packageId ? { packageId } : undefined);
        setMessages((prev) => [
          ...prev,
          {
            id: assistantId,
            role: "assistant",
            content: response.reply,
            ...(response.packages.length > 0 ? { packages: response.packages } : {}),
            ...(response.menuSuggestions.length > 0
              ? { menuSuggestions: response.menuSuggestions }
              : {}),
          },
        ]);
      } catch (error) {
        const failureId = nextId();
        setMessages((prev) => [
          ...prev,
          {
            id: failureId,
            role: "assistant",
            content: friendlyAssistantError(error),
            error: true,
            retryText: userText,
          },
        ]);
      } finally {
        pendingRef.current = false;
        setPending(false);
      }
    },
    [packageId],
  );

  /** Send the composer text as a new customer turn. */
  const send = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text || pendingRef.current) return;

      const userMessage: ChatUiMessage = {
        id: nextId(),
        role: "user",
        content: text,
      };
      const base = [...messages, userMessage];
      setMessages(base);
      setInput("");
      void runChat(base, text);
    },
    [messages, runChat],
  );

  /** Replay the failed turn after dropping its error bubble. */
  const retry = useCallback(() => {
    if (pendingRef.current) return;
    const lastError = [...messages].reverse().find((message) => message.error);
    if (!lastError?.retryText) return;

    const base = messages.filter((message) => message.id !== lastError.id);
    setMessages(base);
    void runChat(base, lastError.retryText);
  }, [messages, runChat]);

  /** Clear the conversation back to the greeting. */
  const clear = useCallback(() => {
    if (pendingRef.current) return;
    setMessages([welcomeMessage()]);
    setInput("");
  }, []);

  return (
    <>
      <AssistantButton open={open} onClick={() => setOpen((value) => !value)} />

      <AnimatePresence>
        {open && (
          /*
           * Viewport-sized, click-through wrapper: the chat window inside is
           * `position: fixed`, and a transformed ancestor would otherwise
           * re-anchor it — aligning the wrapper with the viewport keeps the
           * offsets identical while still allowing the pop-in animation.
           */
          <motion.div
            key="caterpro-window"
            className="pointer-events-none fixed inset-0 z-[60]"
            initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <div className="pointer-events-auto">
              <ChatWindow
                messages={messages}
                pending={pending}
                input={input}
                prompts={SUGGESTED_PROMPTS}
                onInputChange={setInput}
                onSend={() => send(input)}
                onRetry={retry}
                onClear={clear}
                onClose={() => setOpen(false)}
                inputRef={inputRef}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Local greeting — part of the UI, never sent back to the API. */
function welcomeMessage(): ChatUiMessage {
  return {
    id: "msg-welcome",
    role: "assistant",
    content:
      "Hello! I'm CaterPro Assistant, your catering concierge for Feastora.\n\nTell me about your event — type, guest count, budget and any food preferences — and I'll find real packages that fit. I can also walk you through menus, booking and payment.",
    ephemeral: true,
  };
}

/** Starter questions offered above the composer (FR-090, FR-093). */
const SUGGESTED_PROMPTS = [
  "Plan a wedding for 150 guests",
  "Birthday party for 80 guests under ৳40,000",
  "Show me buffet packages",
  "Suggest a traditional Bengali menu",
  "How does booking and payment work?",
  "What catering categories do you have?",
] as const;
