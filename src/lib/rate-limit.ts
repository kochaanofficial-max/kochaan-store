/**
 * Tiny in-memory rate limiter for the public POST routes (register, password
 * reset, newsletter). The app runs as one Node process on shared hosting, so a
 * per-process Map is enough to stop scripted abuse; it resets on restart and
 * is intentionally not shared between instances.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

/** Client address for rate-limit keys. Hostinger proxies through one hop. */
export function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "local";
}
