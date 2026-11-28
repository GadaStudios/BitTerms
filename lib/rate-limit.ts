/**
 * In-memory, per-IP rate limiter best-effort guard for /api/*.
 *
 * Not a replacement for a WAF/CDN rate-limit rule, but stops accidental
 * bursts without any heavy dependency.
 */
const HITS = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000;
const MAX_HITS = 30;

export function rateLimit(ip: string): { allowed: boolean; retryAfterMs: number } {
  const now = Date.now();
  const entry = HITS.get(ip);

  if (!entry || now >= entry.resetAt) {
    HITS.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterMs: 0 };
  }

  entry.count += 1;
  if (entry.count > MAX_HITS) {
    return { allowed: false, retryAfterMs: entry.resetAt - now };
  }

  return { allowed: true, retryAfterMs: 0 };
}
