/**
 * Simple in-memory sliding-window rate limiter.
 * Suitable for a single Node process / container.
 * For multi-instance deployments, replace with Redis.
 */

type Entry = { timestamps: number[] };

const store = new Map<string, Entry>();

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetMs: number;
};

export function rateLimit(
  key: string,
  {
    windowMs = 60_000,
    max = 60,
  }: { windowMs?: number; max?: number } = {}
): RateLimitResult {
  const now = Date.now();
  const entry = store.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  if (entry.timestamps.length >= max) {
    store.set(key, entry);
    const oldest = entry.timestamps[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      resetMs: windowMs - (now - oldest),
    };
  }

  entry.timestamps.push(now);
  store.set(key, entry);

  // Opportunistic cleanup
  if (store.size > 10_000) {
    for (const [k, v] of store) {
      v.timestamps = v.timestamps.filter((t) => now - t < windowMs);
      if (v.timestamps.length === 0) store.delete(k);
    }
  }

  return {
    allowed: true,
    remaining: max - entry.timestamps.length,
    resetMs: windowMs,
  };
}

/** Test helper */
export function _resetRateLimitStore() {
  store.clear();
}
