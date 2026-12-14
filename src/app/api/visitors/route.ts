import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ACTIVE_SESSION_TTL_MS = 90 * 1000;
const STORE_PATH =
  process.env.VISITOR_DATA_FILE || path.join(os.tmpdir(), "socialsnap-visitors.json");
const SAFE_SESSION_ID = /^[A-Za-z0-9_-]{8,64}$/;

interface PersistedVisitorCounts {
  totalVisits: number;
  todayVisits: number;
  todayKey: string;
}

declare global {
  var __snapvaultVisitorCounts: PersistedVisitorCounts | undefined;
  var __snapvaultActiveVisitors: Map<string, number> | undefined;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadStore(): PersistedVisitorCounts {
  const todayKey = getTodayKey();
  if (globalThis.__snapvaultVisitorCounts) {
    if (globalThis.__snapvaultVisitorCounts.todayKey !== todayKey) {
      globalThis.__snapvaultVisitorCounts.todayKey = todayKey;
      globalThis.__snapvaultVisitorCounts.todayVisits = 0;
    }
    return globalThis.__snapvaultVisitorCounts;
  }

  let initial: PersistedVisitorCounts = {
    totalVisits: 0,
    todayVisits: 0,
    todayKey,
  };

  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = JSON.parse(fs.readFileSync(STORE_PATH, "utf8")) as Partial<PersistedVisitorCounts>;
      const totalVisits = typeof raw.totalVisits === "number" && raw.totalVisits >= 0 ? raw.totalVisits : 0;
      const sameDay = raw.todayKey === todayKey;
      const todayVisits =
        sameDay && typeof raw.todayVisits === "number" && raw.todayVisits >= 0
          ? raw.todayVisits
          : 0;
      initial = { totalVisits, todayVisits, todayKey };
    }
  } catch {
    // Start fresh if store file is unreadable or corrupt
  }

  globalThis.__snapvaultVisitorCounts = initial;
  return initial;
}

function getActiveSessions(): Map<string, number> {
  if (!globalThis.__snapvaultActiveVisitors) {
    globalThis.__snapvaultActiveVisitors = new Map();
  }
  const now = Date.now();
  for (const [id, lastSeen] of globalThis.__snapvaultActiveVisitors.entries()) {
    if (now - lastSeen > ACTIVE_SESSION_TTL_MS) {
      globalThis.__snapvaultActiveVisitors.delete(id);
    }
  }
  return globalThis.__snapvaultActiveVisitors;
}

async function persistStore(store: PersistedVisitorCounts): Promise<void> {
  try {
    await fsp.writeFile(STORE_PATH, JSON.stringify(store), "utf8");
  } catch {
    // Non-fatal on read-only containers
  }
}

export async function GET(request: NextRequest) {
  const limited = enforceRateLimit(request, "visitors-read", 120);
  if (limited) return limited;

  const store = loadStore();
  const active = getActiveSessions();

  return NextResponse.json(
    {
      success: true,
      data: {
        totalVisits: store.totalVisits,
        todayVisits: store.todayVisits,
        liveNow: Math.max(1, active.size),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, "visitors-write", 120);
  if (limited) return limited;

  let sessionId = "";
  let isNewVisit = false;
  try {
    const body = (await request.json()) as {
      sessionId?: unknown;
      isNewVisit?: unknown;
    };
    if (typeof body.sessionId === "string" && SAFE_SESSION_ID.test(body.sessionId)) {
      sessionId = body.sessionId;
    }
    isNewVisit = body.isNewVisit === true;
  } catch {
    // Treat malformed body as passive read
  }

  const store = loadStore();
  const active = getActiveSessions();

  if (sessionId) {
    active.set(sessionId, Date.now());
  }

  if (isNewVisit) {
    store.totalVisits += 1;
    store.todayVisits += 1;
    await persistStore(store);
  }

  return NextResponse.json(
    {
      success: true,
      data: {
        totalVisits: store.totalVisits,
        todayVisits: store.todayVisits,
        liveNow: Math.max(1, active.size),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
