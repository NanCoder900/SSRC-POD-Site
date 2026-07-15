/**
 * app/lib/valkey.server.ts
 *
 * Shared Upstash Redis client used by vy-cache.server.ts, so the
 * product/category cache is shared across every Vercel function
 * invocation instead of living inside just one cold-started instance.
 *
 * Deliberately uses @upstash/redis (their REST/HTTP client) rather than a
 * TCP client like ioredis. On Vercel, each function invocation can be a
 * fresh, short-lived process — a TCP client would mean opening (and
 * often not cleanly closing) a new socket per invocation, which both adds
 * connection-setup latency and can exhaust Upstash's TCP connection
 * limit under bursty serverless traffic. The REST client is just a
 * `fetch()` call, which is exactly the shape serverless functions want.
 *
 * Configure with the two env vars from the Upstash dashboard's REST API
 * section (NOT the TCP "redis://" connection string):
 *   UPSTASH_REDIS_REST_URL=https://<...>.upstash.io
 *   UPSTASH_REDIS_REST_TOKEN=<...>
 *
 * If either is unset, getValkeyClient() returns null and every caller in
 * vy-cache.server.ts transparently falls back to its process-local cache —
 * so this is safe to leave unconfigured in local dev.
 */
import { Redis } from "@upstash/redis";

let client: Redis | null | undefined;

export function getValkeyClient(): Redis | null {
  if (client !== undefined) return client;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    client = null;
    return client;
  }

  client = new Redis({ url, token, automaticDeserialization: false });
  return client;
}
