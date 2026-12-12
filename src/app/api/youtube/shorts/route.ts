import { NextRequest, NextResponse } from "next/server";
import { generateYouTubeShortCandidates } from "@/lib/extractors/youtube-shorts";
import { enforceRateLimit } from "@/lib/rate-limit";
import { validateAndDetectUrl } from "@/lib/url-validator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "shorts-analyze", 20);
  if (rateLimited) return rateLimited;
  try {
    const body = (await request.json()) as {
      url?: unknown;
      clipLength?: number;
    };

    const validation = validateAndDetectUrl(body.url, "youtube");
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const clipLength =
      typeof body.clipLength === "number" ? body.clipLength : 45;
    const result = await generateYouTubeShortCandidates(
      validation.url.toString(),
      clipLength
    );

    return NextResponse.json({ success: true, data: result });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to generate Short clips.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
