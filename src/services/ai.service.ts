/**
 * CaterPro Assistant endpoint client (FR-090–FR-093,
 * feastora-docs/api-documentation.md §3.9).
 *
 * The Gemini key never reaches this module: the browser only ever calls
 * `POST /ai/chat` on the Express API, which does the grounding, the model
 * call and the re-verification of every package id and price.
 *
 * Failures surface as `ApiError` with a stable `AI_*` code (or
 * `RATE_LIMITED`), which `friendlyAssistantError` translates into copy a
 * customer can act on — the global error handler masks 5xx messages in
 * production, so the code is what we must rely on.
 */
import { ApiError, api } from "@/lib/api-client";
import type { ChatContext, ChatResponse, ChatTurn } from "@/types/ai";

/** Conversation window the API accepts (mirrors MAX_MESSAGES server-side). */
export const MAX_TURNS = 60;

/**
 * Ask the assistant one question.
 *
 * `auth` is best-effort: guests may chat without an account (OPEN-13), so a
 * missing session simply sends the request unauthenticated.
 */
export function chat(
  messages: readonly ChatTurn[],
  context?: ChatContext,
): Promise<ChatResponse> {
  return api.post<ChatResponse>(
    "/ai/chat",
    {
      messages: messages.slice(-MAX_TURNS),
      ...(context?.packageId ? { context: { packageId: context.packageId } } : {}),
    },
    { auth: true },
  );
}

/**
 * Turn any failure into a sentence the customer can understand.
 *
 * Ordered from most specific to most generic; the `AI_*` codes come from
 * the API's error envelope, everything else falls back to a safe default
 * (never a raw stack trace or provider message).
 */
export function friendlyAssistantError(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case "AI_NOT_CONFIGURED":
        return "The assistant isn't set up on this server yet. Please try again later.";
      case "AI_TIMEOUT":
        return "The assistant took too long to answer. Please try again.";
      case "AI_PROVIDER_BUSY":
      case "RATE_LIMITED":
        return "The assistant is handling a lot of questions right now. Please wait a moment and try again.";
      case "AI_EMPTY_RESPONSE":
        return "The assistant didn't send anything back. Please try again.";
      case "AI_UNAVAILABLE":
        return "The assistant couldn't reach its AI service. Please try again.";
      case "VALIDATION_ERROR":
        return "That message couldn't be processed. Please rephrase and try again.";
      default:
        break;
    }
    // Offline / CORS / aborted fetch all arrive as a status-0 ApiError or a
    // plain message — keep it short and actionable either way.
    if (error.status === 0) {
      return "You seem to be offline. Check your connection and try again.";
    }
    if (error.status >= 500) {
      return "The assistant hit a snag on the server. Please try again in a moment.";
    }
    return error.message || "Something went wrong. Please try again.";
  }

  if (error instanceof TypeError) {
    return "You seem to be offline. Check your connection and try again.";
  }

  return "Something went wrong. Please try again.";
}

/** `true` when the failure is worth offering a Retry button for. */
export function isRetryable(error: unknown): boolean {
  if (error instanceof ApiError) {
    return (
      error.status === 0 ||
      error.status === 429 ||
      error.status >= 500 ||
      (error.code?.startsWith("AI_") ?? false)
    );
  }
  return error instanceof TypeError;
}
