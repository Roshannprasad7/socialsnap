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

interface PersistedVisitorCounts {
  totalVisits: number;
}

declare global {
  var __snapvaultVisitorCounts: PersistedVisitorCounts | undefined;
}

function loadStore(): PersistedVisitorCounts {
  if (globalThis.__snapvaultVisitorCounts) {
    return globalThis.__snapvaultVisitorCounts;
  }

  let totalVisits = 0;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = JSON.parse(fs.readFileSync(STORE_PATH, "utf8")) as Partial<PersistedVisitorCounts>;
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

  return NextResponse.json(
    {
      success: true,
      data: {
        totalVisits: store.totalVisits,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, "visitors-write", 120);
  if (limited) return limited;

  let isNewVisit = false;
  try {
    const body = (await request.json()) as { isNewVisit?: unknown };
    isNewVisit = body.isNewVisit === true;
  } catch {
    // Treat malformed body as passive read
  }

  const store = loadStore();
  if (isNewVisit) {
    store.totalVisits += 1;
    await persistStore(store);
  }

  return NextResponse.json(
    {
      success: true,
      data: {
        totalVisits: store.totalVisits,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
