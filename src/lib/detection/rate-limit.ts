// A small "too many requests" guard for the scan actions.
//
// It counts requests per person in memory. On a hosting service that runs several copies of
// the site, each copy keeps its own count, so this is a best-effort brake against a script
// hammering the scanner, not a strict quota. A shared store (for example a database table
// or a Vercel Marketplace Redis) would be needed for exact limits.

const hits = new Map<string, number[]>();

/** Returns true when the request is allowed. */
export function allowRequest(
  key: string,
  { limit = 20, windowMs = 60_000, now = Date.now() } = {},
): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);

  // keep memory bounded: forget people who have not been seen for a while
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= windowMs)) hits.delete(k);
    }
  }
  return true;
}

/** For tests. */
export function resetRateLimit() {
  hits.clear();
}
