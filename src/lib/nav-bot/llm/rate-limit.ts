/**
 * Rate limiter sliding-window in-memory untuk endpoint NavBot (Fase 6).
 * Cukup untuk satu proses server; di deployment multi-instance batas ini
 * berlaku per instance (dokumentasikan sebagai batasan yang disadari).
 * Logika murni (waktu di-inject) agar bisa diuji deterministik.
 */
export interface SlidingWindowLimiter {
  check: (key: string, now?: number) => boolean;
  reset: (key?: string) => void;
}

export function createSlidingWindowLimiter(
  limitPerWindow: number,
  windowMs: number
): SlidingWindowLimiter {
  const hits = new Map<string, number[]>();

  function prune(key: string, now: number): number[] {
    const cutoff = now - windowMs;
    const kept = (hits.get(key) ?? []).filter((ts) => ts > cutoff);
    if (kept.length === 0) hits.delete(key);
    else hits.set(key, kept);
    return kept;
  }

  return {
    check(key: string, now = Date.now()): boolean {
      if (limitPerWindow <= 0) return true;

      // Sapuan oportunistik agar map tidak tumbuh tanpa batas.
      if (hits.size > 1000) {
        for (const existingKey of [...hits.keys()]) prune(existingKey, now);
      }

      const kept = prune(key, now);
      if (kept.length >= limitPerWindow) return false;
      kept.push(now);
      hits.set(key, kept);
      return true;
    },
    reset(key?: string): void {
      if (key) hits.delete(key);
      else hits.clear();
    },
  };
}

/** Ambil kunci rate limit dari header request (IP klien). */
export function getNavBotRateLimitKey(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  const ip =
    forwardedFor?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "unknown";
  return `ip:${ip}`;
}
