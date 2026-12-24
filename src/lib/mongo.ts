import { MongoClient, type Db } from "mongodb";
import { serverEnv } from "@/lib/env.server";

/**
 * Lazy MongoDB access for Better Auth (FR-010 — MongoDB adapter).
 *
 * The connection is established on the first authenticated request, not at
 * import time, so `next build` and the proxy never touch the network. Failures
 * are recoverable: the attempt is discarded and the next request retries, which
 * keeps dev ergonomic while `MONGODB_URI` is still being provisioned (the auth
 * routes answer 503 with a clear message until the database is reachable).
 */
let clientPromise: Promise<MongoClient> | null = null;

function databaseNameFrom(uri: string): string {
  // `new URL()` rejects multi-host mongodb:// URIs, so parse by hand:
  // drop the query, the scheme and any userinfo, then read the path segment.
  // The fallback MUST match the Express API's default (`feastoraDB`, see
  // feastora-server src/config/database.ts) so auth users and API data live
  // in the same database even when the URI carries no path.
  try {
    const withoutQuery = uri.split("?")[0] ?? uri;
    const withoutScheme = withoutQuery.replace(/^mongodb(\+srv)?:\/\//i, "");
    const afterUserInfo = withoutScheme.replace(/^.*@/, "");
    const segments = afterUserInfo.split("/");
    const name = segments.length > 1 ? segments[1] : "";
    return name || "feastoraDB";
  } catch {
    return "feastoraDB";
  }
}

async function connect(): Promise<MongoClient> {
  const client = new MongoClient(serverEnv.mongoUri, {
    serverSelectionTimeoutMS: 5_000,
    maxPoolSize: 10,
  });
  try {
    await client.connect();
    return client;
  } catch (error) {
    // Drop the failed attempt so a later request retries once Mongo is up.
    clientPromise = null;
    void client.close().catch(() => undefined);
    throw error;
  }
}

/** Shared MongoClient — created once per process, retried after failures. */
export function getMongoClient(): Promise<MongoClient> {
  if (!clientPromise) {
    clientPromise = connect();
    // Keep the rejection handled: every caller awaits its own chain, but the
    // stored promise must never surface as an unhandled rejection.
    clientPromise.catch(() => undefined);
  }
  return clientPromise;
}

/** The database Better Auth's adapter writes to (name parsed from the URI). */
export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(databaseNameFrom(serverEnv.mongoUri));
}
