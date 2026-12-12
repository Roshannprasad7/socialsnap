import { NextRequest, NextResponse } from "next/server";
import { extractMedia } from "@/lib/extractors";
import { enforceRateLimit } from "@/lib/rate-limit";
import { PlatformId } from "@/lib/types";
import { validateAndDetectUrl } from "@/lib/url-validator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "extract", 30);
  if (rateLimited) return rateLimited;
  try {
    const body = (await request.json()) as {
      url?: unknown;
      expectedPlatform?: PlatformId;
    };

    const validation = validateAndDetectUrl(body.url, body.expectedPlatform);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const result = await extractMedia(validation.url.toString(), validation.platform);
    return NextResponse.json({ success: true, data: result });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to inspect the provided media URL.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
