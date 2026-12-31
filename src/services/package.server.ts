import { headers } from "next/headers";
import { getAuth } from "@/lib/auth-server";
import { env } from "@/lib/env";
import {
  buildPackageQueryString,
  type PackageListParams,
  type PackageListResult,
} from "@/services/package.service";
import type { ApiEnvelope } from "@/types/api";
import type {
  PackageDetail,
  PackageFacets,
  PackageMenuItemsResult,
} from "@/types/package";

/** Error preserving the HTTP status code for Server Component `notFound()` handling. */
export class ServerApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ServerApiError";
    this.status = status;
  }
}

/**
 * Server-side fetch helpers for the public catering catalogue.
 *
 * Uses `fetch(..., { cache: "no-store" })` directly against the Express API
 * (no browser `credentials: "include"` or in-memory JWT cache), so Server
 * Components load fresh MongoDB data through Express on every request with
 * zero static or hardcoded fallback data.
 */
function getServerApiBaseUrl(): string {
  const internalUrl = process.env.API_BASE_URL?.trim();
  return (internalUrl || env.NEXT_PUBLIC_API_BASE_URL).replace(/\/+$/, "");
}

async function getServerAuthToken(): Promise<string | null> {
  try {
    const auth = await getAuth();
    const result = await auth.api.getToken({ headers: await headers() });
    return result?.token ?? null;
  } catch {
    return null;
  }
}

async function serverGet<T>(
  path: string,
  options: { auth?: boolean } = {},
): Promise<T> {
  const url = `${getServerApiBaseUrl()}${path}`;
  const reqHeaders: Record<string, string> = { Accept: "application/json" };

  if (options.auth) {
    const token = await getServerAuthToken();
    if (!token) {
      throw new ServerApiError(401, "Authentication required.");
    }
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      cache: "no-store",
      headers: reqHeaders,
    });
  } catch {
    throw new ServerApiError(
      503,
      "Could not reach the catering API server. Please make sure the Express server is running.",
    );
  }

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || payload?.success === false) {
    throw new ServerApiError(
      response.status,
      payload?.message ?? `Request failed with status ${response.status}`,
    );
  }

  if (!payload || payload.data === undefined) {
    throw new ServerApiError(
      502,
      "The catering API returned an unexpected response.",
    );
  }

  return payload.data;
}

export function fetchPackagesServer(
  params: PackageListParams = {},
): Promise<PackageListResult> {
  const qs = buildPackageQueryString(params);
  return serverGet<PackageListResult>(`/packages${qs ? `?${qs}` : ""}`);
}

export function fetchPackageFacetsServer(): Promise<PackageFacets> {
  return serverGet<PackageFacets>("/packages/facets");
}

export function fetchPackageByIdServer(id: string): Promise<PackageDetail> {
  return serverGet<PackageDetail>(`/packages/${encodeURIComponent(id)}`, {
    auth: true,
  });
}

export function fetchPackageMenuItemsServer(
  id: string,
): Promise<PackageMenuItemsResult> {
  return serverGet<PackageMenuItemsResult>(
    `/packages/${encodeURIComponent(id)}/menu-items`,
    { auth: true },
  );
}
