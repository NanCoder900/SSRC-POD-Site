/**
 * app/lib/vy-cache.server.ts
 *
 * TTL cache for VarYar API reads (products, categories), backed by an
 * Upstash Redis REST client so the cache is SHARED across every Vercel
 * function invocation instead of living inside one instance's memory.
 * This matters a lot for egress: previously every serverless instance
 * (and every cold start) had its own empty in-memory cache, so the same
 * "cached" data was being re-fetched from VarYar once per instance
 * instead of once for the whole deployment.
 *
 * Falls back to a process-local in-memory cache automatically if:
 *  - no Upstash connection is configured (env vars unset), or
 *  - Upstash is temporarily unreachable — a cache outage should never
 *    take the storefront down with it.
 *
 * Includes in-flight request de-duplication (per-process) so concurrent
 * requests for the same key during a cache miss share a single upstream
 * call instead of firing one each (stampede protection).
 */
import { getValkeyClient } from "./valkey.server";

type CacheEntry<T> = { value: T; expiresAt: number };

// Product/category data on a print-on-demand store doesn't change
// second-to-second, and this cache is time-based (not invalidation-based),
// so there's no reason to keep it as short as the old 45s. 5 minutes cuts
// upstream calls dramatically while still picking up catalog edits quickly.
const DEFAULT_TTL_MS = 5 * 60_000;

const memoryStore = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

export async function cached<T>(
  key: string,
  fn: () => Promise<T>,
  ttlMs: number = DEFAULT_TTL_MS,
): Promise<T> {
  const pending = inFlight.get(key) as Promise<T> | undefined;
  if (pending) return pending;

  const promise = (async () => {
    try {
      const fromValkey = await readFromValkey<T>(key);
      if (fromValkey !== undefined) return fromValkey;

      const now = Date.now();
      const memHit = memoryStore.get(key) as CacheEntry<T> | undefined;
      if (memHit && memHit.expiresAt > now) return memHit.value;

      const value = await fn();
      memoryStore.set(key, { value, expiresAt: now + ttlMs });
      await writeToValkey(key, value, ttlMs);
      return value;
    } catch (err) {
      // Upstream (VarYar) failed — serve the last known value if we have
      // one anywhere, rather than failing the page.
      const memHit = memoryStore.get(key) as CacheEntry<T> | undefined;
      if (memHit) return memHit.value;
      throw err;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, promise);
  return promise;
}

async function readFromValkey<T>(key: string): Promise<T | undefined> {
  const client = getValkeyClient();
  if (!client) return undefined;
  try {
    const raw = await client.get<string>(`vy:${key}`);
    return raw === null || raw === undefined ? undefined : (JSON.parse(raw) as T);
  } catch {
    return undefined; // Upstash unreachable/erroring — fall through to memory/live fetch
  }
}

async function writeToValkey<T>(key: string, value: T, ttlMs: number): Promise<void> {
  const client = getValkeyClient();
  if (!client) return;
  try {
    await client.set(`vy:${key}`, JSON.stringify(value), { px: ttlMs });
  } catch {
    // Best-effort only — memory cache + live fetch remain the fallback.
  }
}
