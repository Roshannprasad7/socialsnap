import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORE_PATH =
  process.env.VISITOR_DATA_FILE || path.join(os.tmpdir(), "socialsnap-visitors.json");
const REDIS_COUNTER_KEY = "socialsnap:total_visits";
const ABACUS_NAMESPACE =
  process.env.VISITOR_ABACUS_NAMESPACE?.trim() ||
  `socialsnap-${crypto
    .createHash("sha256")
    .update(process.env.VISITOR_SALT || "socialsnap.online-stark-project-v1")
    .digest("hex")
    .slice(0, 12)}`;
const ABACUS_KEY = "total_visits";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
};

interface PersistedVisitorCounts {
  totalVisits: number;
}

declare global {
  var __snapvaultVisitorCounts: PersistedVisitorCounts | undefined;
}

function getBaseOffset(): number {
  const parsed = Number(process.env.VISITOR_BASE_COUNT || "0");
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
}

async function queryUpstashRedis(
  command: "GET" | "INCR"
): Promise<number | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  try {
    const res = await fetch(
      `${url}/${command.toLowerCase()}/${encodeURIComponent(REDIS_COUNTER_KEY)}`,
      {
        method: command === "INCR" ? "POST" : "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return null;
    const payload = (await res.json()) as { result?: number | string | null };
    const value = Number(payload.result ?? 0);
    return Number.isFinite(value) && value >= 0 ? Math.floor(value) : null;
  } catch {
    return null;
  }
}

async function queryAbacusCounter(
  action: "get" | "hit"
): Promise<number | null> {
  // Explicit VISITOR_DATA_FILE keeps local/automated tests isolated from external state
  if (process.env.VISITOR_DATA_FILE) return null;

  try {
    const res = await fetch(
      `https://abacus.jasoncameron.dev/${action}/${encodeURIComponent(ABACUS_NAMESPACE)}/${ABACUS_KEY}`,
      {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(3500),
      }
    );
    if (action === "get" && res.status === 404) {
      return 0;
    }
    if (!res.ok) return null;
    const payload = (await res.json()) as { value?: number };
    const value = Number(payload.value ?? 0);
    return Number.isFinite(value) && value >= 0 ? Math.floor(value) : null;
  } catch {
    return null;
  }
}

function loadLocalStore(): PersistedVisitorCounts {
  if (globalThis.__snapvaultVisitorCounts) {
    return globalThis.__snapvaultVisitorCounts;
  }

  let totalVisits = 0;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = JSON.parse(
        fs.readFileSync(STORE_PATH, "utf8")
      ) as Partial<PersistedVisitorCounts>;
      if (typeof raw.totalVisits === "number" && raw.totalVisits >= 0) {
        totalVisits = raw.totalVisits;
      }
    }
  } catch {
    // Start fresh if store file is unreadable or corrupt
  }

  globalThis.__snapvaultVisitorCounts = { totalVisits };
  return globalThis.__snapvaultVisitorCounts;
}

async function persistLocalStore(store: PersistedVisitorCounts): Promise<void> {
  try {
    await fsp.writeFile(STORE_PATH, JSON.stringify(store), "utf8");
  } catch {
    // Non-fatal on read-only containers
  }
}

export async function GET(request: NextRequest) {
  const limited = enforceRateLimit(request, "visitors-read", 120);
  if (limited) return limited;

  const baseOffset = getBaseOffset();
  const store = loadLocalStore();

  const redisCount = await queryUpstashRedis("GET");
  if (redisCount !== null) {
    return NextResponse.json(
      {
        success: true,
        data: {
          totalVisits: baseOffset + redisCount,
          persistent: true,
        },
      },
      { headers: NO_CACHE_HEADERS }
    );
  }

  const abacusCount = await queryAbacusCounter("get");
  if (abacusCount !== null) {
    if (abacusCount > store.totalVisits) {
      store.totalVisits = abacusCount;
      await persistLocalStore(store);
    }
    return NextResponse.json(
      {
        success: true,
        data: {
          totalVisits: baseOffset + Math.max(abacusCount, store.totalVisits),
          persistent: true,
        },
      },
      { headers: NO_CACHE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      success: true,
      data: {
        totalVisits: baseOffset + store.totalVisits,
        persistent: false,
      },
    },
    { headers: NO_CACHE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, "visitors-write", 120);
  if (limited) return limited;

  let shouldIncrement = true;
  try {
    const body = (await request.json()) as { isNewVisit?: unknown };
    if (body.isNewVisit === false) {
      shouldIncrement = false;
    }
  } catch {
    // Empty or malformed POST body still registers the visit
  }

  const baseOffset = getBaseOffset();
  const store = loadLocalStore();

  const redisInitial = await queryUpstashRedis(shouldIncrement ? "INCR" : "GET");
  if (redisInitial !== null) {
    const finalRedisCount =
      redisInitial === 0 ? (await queryUpstashRedis("INCR")) ?? 1 : redisInitial;
    return NextResponse.json(
      {
        success: true,
        data: {
          totalVisits: baseOffset + finalRedisCount,
          persistent: true,
        },
      },
      { headers: NO_CACHE_HEADERS }
    );
  }

  const abacusInitial = await queryAbacusCounter(shouldIncrement ? "hit" : "get");
  if (abacusInitial !== null) {
    const finalAbacusCount =
      abacusInitial === 0 ? (await queryAbacusCounter("hit")) ?? 1 : abacusInitial;
    if (finalAbacusCount > store.totalVisits) {
      store.totalVisits = finalAbacusCount;
      await persistLocalStore(store);
    }
    return NextResponse.json(
      {
        success: true,
        data: {
          totalVisits: baseOffset + Math.max(finalAbacusCount, store.totalVisits),
          persistent: true,
        },
      },
      { headers: NO_CACHE_HEADERS }
    );
  }

  if (shouldIncrement || store.totalVisits === 0) {
    store.totalVisits += 1;
    await persistLocalStore(store);
  }

  return NextResponse.json(
    {
      success: true,
      data: {
        totalVisits: baseOffset + store.totalVisits,
        persistent: false,
      },
    },
    { headers: NO_CACHE_HEADERS }
  );
}
