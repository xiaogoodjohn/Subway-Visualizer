export interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export class BoundedRateLimiter {
  private readonly bucket = new Map<string, RateLimitEntry>();
  private ops = 0;

  constructor(
    private readonly limit: number,
    private readonly windowMs = 60_000,
    private readonly maxEntries = 10_000,
  ) {}

  check(key: string): boolean {
    const now = Date.now();
    this.ops++;
    if (this.ops % 128 === 0 || this.bucket.size >= this.maxEntries) {
      this.prune(now);
    }

    const existing = this.bucket.get(key);
    if (!existing || now > existing.resetAt) {
      if (this.bucket.size >= this.maxEntries) {
        const oldestKey = this.bucket.keys().next().value;
        if (oldestKey !== undefined) {
          this.bucket.delete(oldestKey);
        }
      }
      this.bucket.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }

    if (existing.count >= this.limit) {
      return false;
    }
    existing.count++;
    return true;
  }

  private prune(now: number): void {
    for (const [k, entry] of this.bucket) {
      if (now > entry.resetAt) {
        this.bucket.delete(k);
      }
    }
  }
}
