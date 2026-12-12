/**
 * Small in-memory fixed-window limiter, keyed by anything (IP, IP + email…).
 * Enough for a single-instance studio site; swap for Redis if this ever scales out.
 */
export class RateLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Records a hit. Returns false once the key is over its limit. */
  hit(key: string): boolean {
    const now = Date.now();
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      this.sweep(now);
      return true;
    }
    entry.count += 1;
    return entry.count <= this.limit;
  }

  isBlocked(key: string): boolean {
    const entry = this.hits.get(key);
    return Boolean(entry && entry.resetAt > Date.now() && entry.count >= this.limit);
  }

  reset(key: string) {
    this.hits.delete(key);
  }

  /** Seconds until the key's window resets. */
  retryAfter(key: string): number {
    const entry = this.hits.get(key);
    return entry ? Math.max(0, Math.ceil((entry.resetAt - Date.now()) / 1000)) : 0;
  }

  private sweep(now: number) {
    if (this.hits.size < 5000) return;
    for (const [key, entry] of this.hits) {
      if (entry.resetAt <= now) this.hits.delete(key);
    }
  }
}

/** Client IP, honouring a proxy only when the app is told to trust one. */
export function clientIp(req: { ip?: string; socket?: { remoteAddress?: string } }): string {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}
