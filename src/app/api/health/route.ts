import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/platforms";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: SITE_CONFIG.name,
    project: "Stark Project",
    timestamp: new Date().toISOString(),
  });
}
