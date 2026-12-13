type Bucket = { count: number; resetAt: number };

const MAX_BUCKETS = 10_000;

// Keep one map per process even if Next.js bundles this module into several
// server chunks (route handlers, server actions, pages), otherwise each chunk
// would count attempts separately.
const globalForRateLimit = globalThis as unknown as {
  __asadRateBuckets?: Map<string, Bucket>;
  __asadRateSweeper?: boolean;
};

const buckets: Map<string, Bucket> = (globalForRateLimit.__asadRateBuckets ??= new Map<string, Bucket>());

function sweep(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/**
 * Small in-process fixed-window limiter for authentication and public forms.
 * For multi-instance deployments, swap this for Redis / Upstash.
 */
export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; remaining: number } {
  const now = Date.now();
  if (buckets.size >= MAX_BUCKETS) sweep(now);

  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }

  if (bucket.count >= limit) {
    return { ok: false, remaining: 0 };
  }

  bucket.count += 1;
  return { ok: true, remaining: limit - bucket.count };
}

// Periodically clear expired entries without holding the process open.
if (!globalForRateLimit.__asadRateSweeper && typeof setInterval === "function") {
  globalForRateLimit.__asadRateSweeper = true;
  const interval = setInterval(() => sweep(Date.now()), 10 * 60 * 1000);
  if (typeof interval === "object" && "unref" in interval) interval.unref();
}
