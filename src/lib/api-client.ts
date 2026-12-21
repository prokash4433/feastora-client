import { env } from "@/lib/env";
import { getJwt, peekJwt } from "@/lib/jwt-cache";
import type { ApiEnvelope } from "@/types/api";

/** Error thrown for any non-successful API response. */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /**
   * Attach the Better Auth JWT as `Authorization: Bearer …` (CH-2). When the
   * in-memory cache is cold the token is fetched from `/api/auth/token`
   * first; without a session the request still goes out unauthenticated and
   * the API answers 401.
   */
  auth?: boolean;
}

/**
 * Thin typed fetch wrapper around the Express API.
 *
 * Every call goes through the uniform envelope defined in
 * feastora-docs/api-documentation.md: failures (HTTP error or
 * `success: false`) become an `ApiError` so callers handle one error type.
 *
 * Business endpoints are registered per stage — see api-documentation.md §3.
 */
async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, headers = {}, signal, auth = false } = options;
  const token = auth ? await getJwt() : peekJwt();

  const response = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
    method,
    cache: method === "GET" ? "no-store" : undefined,
    credentials: "include",
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  const payload = (await response.json().catch(() => null)) as ApiEnvelope | null;

  if (!response.ok || payload?.success === false) {
    throw new ApiError(
      response.status,
      payload?.message ?? `Request failed with status ${response.status}`,
      payload?.error?.code,
      payload?.error?.details,
    );
  }

  return (payload?.data ?? payload) as T;
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "POST", body }),
  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "PATCH", body }),
  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "PUT", body }),
  remove: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
