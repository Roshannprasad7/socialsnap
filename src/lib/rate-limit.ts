import { NextRequest, NextResponse } from "next/server";

interface BucketEntry {
  count: number;
  resetAt: number;
}

declare global {
  var __socialsnapRateLimit: Map<string, BucketEntry> | undefined;
}

function getStore(): Map<string, BucketEntry> {
  if (!globalThis.__socialsnapRateLimit) {
    globalThis.__socialsnapRateLimit = new Map();
  }
  return globalThis.__socialsnapRateLimit;
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("cf-connecting-ip") ||
    "local"
  );
}

export function enforceRateLimit(
  request: NextRequest,
  scope: string,
  maxRequests: number,
  windowMs = 60_000
): NextResponse | null {
  const store = getStore();
  const now = Date.now();

  // Opportunistic cleanup to keep map bounded
  if (store.size > 5000) {
    for (const [k, v] of store.entries()) {
      if (v.resetAt <= now) {
        store.delete(k);
      }
    }
  }

  const key = `${scope}:${getClientIp(request)}`;
  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (existing.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return NextResponse.json(
      {
        success: false,
        error: `Too many requests. Please wait ${retryAfterSec}s and try again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSec) },
      }
    );
  }

  existing.count += 1;
  return null;
}
