// Lightweight, in-memory rate limiter for Next.js API Routes

interface RateRecord {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateRecord>();

// Periodic cleanup every 5 minutes to keep memory footprint tiny
if (typeof setInterval !== "undefined") {
  const timer = setInterval(() => {
    const now = Date.now();
    rateLimitMap.forEach((data, key) => {
      if (now > data.resetTime) {
        rateLimitMap.delete(key);
      }
    });
  }, 5 * 60 * 1000);
  if (typeof (timer as unknown as { unref?: () => void }).unref === "function") {
    (timer as unknown as { unref: () => void }).unref();
  }
}

export function checkRateLimit(
  identifier: string,
  { limit = 10, windowMs = 60 * 1000 }: { limit?: number; windowMs?: number } = {}
): { success: boolean; remaining: number; retryAfter: number } {
  const now = Date.now();
  const record = rateLimitMap.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(identifier, {
      count: 1,
      resetTime: now + windowMs,
    });
    return { success: true, remaining: limit - 1, retryAfter: 0 };
  }

  if (record.count >= limit) {
    const retryAfter = Math.max(1, Math.ceil((record.resetTime - now) / 1000));
    return { success: false, remaining: 0, retryAfter };
  }

  record.count += 1;
  return { success: true, remaining: limit - record.count, retryAfter: 0 };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers?.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return (
    request.headers?.get("x-real-ip") ||
    request.headers?.get("cf-connecting-ip") ||
    "127.0.0.1"
  );
}
