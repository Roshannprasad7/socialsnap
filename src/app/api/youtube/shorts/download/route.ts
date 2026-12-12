import { execFile } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { promisify } from "node:util";
import { NextRequest, NextResponse } from "next/server";
import { decryptTokenPayload } from "@/lib/crypto-vault";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getCachedOrResolveStreamUrls } from "@/lib/extractors/stream-cache";
import { getYtDlpBinary, getYtDlpRuntimeArgs } from "@/lib/extractors/ytdlp";
import { buildContentDisposition } from "@/lib/format-utils";
import { validateAndDetectUrl } from "@/lib/url-validator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const execFileAsync = promisify(execFile);

type CropMode = "blurfit" | "vertical" | "original";

// Blur at 180x320 then upscale bilinear to 720x1280 (~16x faster than blurring full 720x1280 frames)
const BLURFIT_BASE_GRAPH =
  "[0:v]split=2[bg][fg];[bg]scale=180:320:force_original_aspect_ratio=increase,crop=180:320,boxblur=6:2,eq=brightness=-0.10,scale=720:1280:flags=bilinear[bg2];[fg]scale=720:-2:force_original_aspect_ratio=decrease[fg2];[bg2][fg2]overlay=(W-w)/2:(H-h)/2,setsar=1";

function nodeReadableToWebStream(
  nodeStream: Readable,
  onCleanup: () => void
): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      nodeStream.on("data", (chunk: Buffer) => {
        controller.enqueue(new Uint8Array(chunk));
      });
      nodeStream.on("end", () => {
        controller.close();
        onCleanup();
      });
      nodeStream.on("error", (err) => {
        controller.error(err);
        onCleanup();
      });
    },
    cancel() {
      nodeStream.destroy();
      onCleanup();
    },
  });
}

function toAssTimestamp(seconds: number): string {
  const s = Math.max(0, seconds);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = Math.floor(s % 60);
  const cs = Math.min(99, Math.floor((s - Math.floor(s)) * 100));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${hrs}:${pad(mins)}:${pad(secs)}.${pad(cs)}`;
}

function escapeAssText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\{/g, "(")
    .replace(/\}/g, ")")
    .replace(/\r?\n/g, "\\N")
    .toUpperCase();
}

function buildAssContent(
  captions: Array<{ start: number; end: number; text: string }>
): string {
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Opus,Arial,44,&H0000F2FF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,4,2,2,42,42,240,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const lines = captions.map((c) => {
    const start = toAssTimestamp(c.start);
    const end = toAssTimestamp(Math.max(c.start + 0.4, c.end));
    return `Dialogue: 0,${start},${end},Opus,,0,0,0,,${escapeAssText(c.text)}`;
  });

  return header + lines.join("\n") + "\n";
}

function escapeFfmpegFilterPath(filePath: string): string {
  return filePath.replace(/\\/g, "/").replace(/^([A-Za-z]):/, "$1\\:");
}

function appendVideoFilterArgs(
  ffArgs: string[],
  crop: CropMode,
  audioInputIndex: number | null,
  assPath: string | null
) {
  const escapedAss = assPath ? escapeFfmpegFilterPath(assPath) : null;

  if (crop === "blurfit") {
    const graph = escapedAss
      ? `${BLURFIT_BASE_GRAPH},ass='${escapedAss}'[vout]`
      : `${BLURFIT_BASE_GRAPH}[vout]`;

    ffArgs.push("-filter_complex", graph, "-map", "[vout]");
    if (audioInputIndex !== null) {
      ffArgs.push("-map", `${audioInputIndex}:a:0`);
    } else {
      ffArgs.push("-map", "0:a?");
    }
    ffArgs.push(
      "-r",
      "30",
      "-c:v",
      "libx264",
      "-preset",
      "superfast",
      "-crf",
      "26",
      "-threads",
      "0",
      "-c:a",
      "copy"
    );
    return;
  }

  if (audioInputIndex !== null) {
    ffArgs.push("-map", "0:v:0", "-map", `${audioInputIndex}:a:0`);
  }

  if (crop === "vertical") {
    const vf = escapedAss
      ? `scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1,ass='${escapedAss}'`
      : "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1";
    ffArgs.push(
      "-vf",
      vf,
      "-r",
      "30",
      "-c:v",
      "libx264",
      "-preset",
      "superfast",
      "-crf",
      "26",
      "-threads",
      "0",
      "-c:a",
      "copy"
    );
  } else {
    ffArgs.push("-c:v", "copy", "-c:a", "copy");
  }
}

async function renderClipViaDirectSeek(
  targetUrl: string,
  start: number,
  duration: number,
  crop: CropMode,
  outputFile: string,
  ffmpegBinary: string,
  assPath: string | null
): Promise<boolean> {
  try {
    const urls = await getCachedOrResolveStreamUrls(
      targetUrl,
      crop === "original" ? "hd" : "fast"
    );

    if (urls.length === 0 || urls.length > 2) {
      return false;
    }

    const ffArgs: string[] = ["-y"];
    if (urls.length === 1) {
      ffArgs.push("-ss", String(start), "-t", String(duration), "-i", urls[0]);
      appendVideoFilterArgs(ffArgs, crop, null, assPath);
    } else {
      ffArgs.push(
        "-ss",
        String(start),
        "-t",
        String(duration),
        "-i",
        urls[0],
        "-ss",
        String(start),
        "-t",
        String(duration),
        "-i",
        urls[1]
      );
      appendVideoFilterArgs(ffArgs, crop, 1, assPath);
      ffArgs.push("-shortest");
    }

    ffArgs.push("-movflags", "+faststart", outputFile);

    await execFileAsync(ffmpegBinary, ffArgs, {
      timeout: 120000,
      maxBuffer: 10 * 1024 * 1024,
    });

    const stat = await fsp.stat(outputFile);
    return stat.size > 1024;
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "shorts-download", 15);
  if (rateLimited) return rateLimited;
  const token = request.nextUrl.searchParams.get("token");
  const burnCaptions = request.nextUrl.searchParams.get("captions") === "1";

  if (!token) {
    return NextResponse.json(
      { success: false, error: "Missing encrypted clip token." },
      { status: 400 }
    );
  }

  const payload = decryptTokenPayload(token);
  if (!payload || payload.platform !== "youtube") {
    return NextResponse.json(
      { success: false, error: "Invalid or expired Short clip token." },
      { status: 401 }
    );
  }

  const validation = validateAndDetectUrl(payload.url, "youtube");
  if (!validation.valid) {
    return NextResponse.json(
      { success: false, error: validation.error },
      { status: 400 }
    );
  }

  const start = Math.max(0, Math.floor(payload.start ?? 0));
  const end = Math.max(start + 5, Math.floor(payload.end ?? start + 30));
  const duration = end - start;
  if (duration > 90) {
    return NextResponse.json(
      { success: false, error: "Short clip duration cannot exceed 90 seconds." },
      { status: 400 }
    );
  }

  const crop: CropMode =
    payload.crop === "original"
      ? "original"
      : payload.crop === "vertical"
        ? "vertical"
        : "blurfit";

  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), "snapvault-short-"));
  const ytdlpBinary = getYtDlpBinary();
  const ffmpegBinary = process.env.FFMPEG_PATH || "ffmpeg";
  const targetUrl = validation.url.toString();

  try {
    let assPath: string | null = null;
    if (
      burnCaptions &&
      crop !== "original" &&
      payload.captions &&
      payload.captions.length > 0
    ) {
      assPath = path.join(tempDir, "captions.ass");
      await fsp.writeFile(assPath, buildAssContent(payload.captions), "utf8");
    }

    let finalFile = path.join(tempDir, "short-final.mp4");
    const directWorked = await renderClipViaDirectSeek(
      targetUrl,
      start,
      duration,
      crop,
      finalFile,
      ffmpegBinary,
      assPath
    );

    if (!directWorked) {
      const rawTemplate = path.join(tempDir, "raw.%(ext)s");
      const ytArgs: string[] = [
        ...getYtDlpRuntimeArgs(),
        "--no-warnings",
        "--no-playlist",
        "--geo-bypass",
        "--socket-timeout",
        "12",
        "--download-sections",
        `*${start}-${end}`,
        "-f",
        crop === "original"
          ? "best[height<=720][ext=mp4]/bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best"
          : "best[height<=360][ext=mp4]/bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
        "--merge-output-format",
        "mp4",
        "-o",
        rawTemplate,
        targetUrl,
      ];

      if (process.env.FFMPEG_PATH) {
        ytArgs.unshift("--ffmpeg-location", process.env.FFMPEG_PATH);
      }

      await execFileAsync(ytdlpBinary, ytArgs, {
        timeout: 180000,
        maxBuffer: 10 * 1024 * 1024,
      });

      const files = await fsp.readdir(tempDir);
      const rawName = files.find((f) => f.startsWith("raw."));
      if (!rawName) {
        throw new Error("Clip extraction produced no video output.");
      }
      const rawFile = path.join(tempDir, rawName);

      if (crop === "original") {
        finalFile = rawFile;
      } else {
        const ffArgs = ["-y", "-i", rawFile];
        appendVideoFilterArgs(ffArgs, crop, null, assPath);
        ffArgs.push("-movflags", "+faststart", finalFile);
        await execFileAsync(ffmpegBinary, ffArgs, {
          timeout: 180000,
          maxBuffer: 10 * 1024 * 1024,
        });
      }
    }

    const stat = await fsp.stat(finalFile);
    const contentDisposition = buildContentDisposition(
      payload.title,
      "mp4",
      "youtube-short"
    );
    const fileStream = fs.createReadStream(finalFile);
    const webStream = nodeReadableToWebStream(fileStream, () => {
      fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    });

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Length": String(stat.size),
        "Content-Disposition": contentDisposition,
        "Cache-Control": "no-store",
      },
    });
  } catch (err: unknown) {
    await fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    const message =
      err instanceof Error ? err.message : "Failed to generate Short video.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
