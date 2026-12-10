/**
 * In-memory fixed-window rate limit per key (client IP). Each server instance keeps
 * its own counts, so on Vercel this is a best-effort guard against draining the free
 * AI quota, not a hard limit.
 */

export interface RateLimitRule {
  limit: number;
  windowMs: number;
}

export const AI_RATE_LIMITS: RateLimitRule[] = [
  { limit: 5, windowMs: 10 * 60 * 1000 },
  { limit: 30, windowMs: 24 * 60 * 60 * 1000 },
];

const MAX_KEYS = 10_000;
const hits = new Map<string, number[]>();

/** Records one hit for `key` and returns how many seconds to wait, or 0 when allowed. */
export function checkRateLimit(key: string, rules: RateLimitRule[] = AI_RATE_LIMITS, now = Date.now()): number {
  const longest = Math.max(...rules.map((r) => r.windowMs));
  const recent = (hits.get(key) ?? []).filter((t) => now - t < longest);

  for (const rule of rules) {
    const inWindow = recent.filter((t) => now - t < rule.windowMs);
    if (inWindow.length >= rule.limit) {
      hits.set(key, recent);
      return Math.ceil((inWindow[0] + rule.windowMs - now) / 1000);
    }
  }

  recent.push(now);
  if (!hits.has(key) && hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value as string);
  hits.set(key, recent);
  return 0;
}

export function resetRateLimits(): void {
  hits.clear();
}
