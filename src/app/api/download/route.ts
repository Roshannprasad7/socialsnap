import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { promisify } from "node:util";
import { NextRequest, NextResponse } from "next/server";
import { decryptTokenPayload } from "@/lib/crypto-vault";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  deriveMegaAesKeyAndIv,
  fetchMegaFileDownloadInfo,
  parseMegaUrl,
} from "@/lib/extractors/cloud";
import { getYtDlpBinary, getYtDlpRuntimeArgs } from "@/lib/extractors/ytdlp";
import { buildContentDisposition } from "@/lib/format-utils";
import { PlatformId } from "@/lib/types";
import { validateAndDetectUrl } from "@/lib/url-validator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const execFileAsync = promisify(execFile);
const SAFE_FORMAT_ID = /^[A-Za-z0-9_+.-]{1,64}$/;

/**
 * Fetch an upstream URL with a timeout that covers only initial connection/headers,
 * so slow mobile clients streaming large files are never cut off mid-transfer.
 */
async function fetchWithConnectTimeout(
  url: string,
  init: RequestInit,
  connectTimeoutMs = 25000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), connectTimeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function nodeReadableToWebStream(
  nodeStream: Readable,
  onCleanup?: () => void
): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      nodeStream.on("data", (chunk: Buffer) => {
        controller.enqueue(new Uint8Array(chunk));
      });
      nodeStream.on("end", () => {
        controller.close();
        onCleanup?.();
      });
      nodeStream.on("error", (err) => {
        controller.error(err);
        onCleanup?.();
      });
    },
    cancel() {
      nodeStream.destroy();
      onCleanup?.();
    },
  });
}

async function handleYtDlpDownload(
  targetUrl: string,
  formatId: string,
  mode: "video" | "audio" | "image" | "file",
  title: string
): Promise<NextResponse> {
  if (!SAFE_FORMAT_ID.test(formatId)) {
    return NextResponse.json(
      { success: false, error: "Invalid format identifier." },
      { status: 400 }
    );
  }

  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), "snapvault-"));
  const outputTemplate = path.join(tempDir, "output.%(ext)s");
  const binary = getYtDlpBinary();

  const args: string[] = [
    ...getYtDlpRuntimeArgs(),
    "--no-warnings",
    "--no-playlist",
    "--geo-bypass",
    "--concurrent-fragments",
    "4",
    "--retries",
    "3",
    "--fragment-retries",
    "3",
    "--buffer-size",
    "16K",
    "--socket-timeout",
    "20",
    "-o",
    outputTemplate,
  ];

  if (process.env.FFMPEG_PATH) {
    args.push("--ffmpeg-location", process.env.FFMPEG_PATH);
  }

  if (mode === "audio") {
    args.push("-f", formatId, "-x", "--audio-format", "mp3", targetUrl);
  } else {
    const resolvedFormat =
      formatId === "best"
        ? "bestvideo+bestaudio/best"
        : formatId.endsWith("+bestaudio")
          ? `${formatId.slice(0, -"+bestaudio".length)}+bestaudio[ext=m4a]/${formatId}`
          : formatId;
    args.push(
      "-f",
      resolvedFormat,
      "--merge-output-format",
      "mp4",
      targetUrl
    );
  }

  try {
    await execFileAsync(binary, args, {
      timeout: 300000,
      maxBuffer: 10 * 1024 * 1024,
    });

    const files = await fsp.readdir(tempDir);
    if (files.length === 0) {
      throw new Error("Download produced no output file.");
    }

    const outputFile = path.join(tempDir, files[0]);
    const stat = await fsp.stat(outputFile);
    const ext =
      path.extname(files[0]).replace(".", "") || (mode === "audio" ? "mp3" : "mp4");
    const contentDisposition = buildContentDisposition(title, ext);

    const fileStream = fs.createReadStream(outputFile);
    const webStream = nodeReadableToWebStream(fileStream, () => {
      fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    });

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        "Content-Type": mode === "audio" ? "audio/mpeg" : "video/mp4",
        "Content-Length": String(stat.size),
        "Content-Disposition": contentDisposition,
        "Cache-Control": "no-store",
      },
    });
  } catch (err: unknown) {
    await fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    const message =
      err instanceof Error ? err.message : "Media download failed on the server.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

async function handleMegaDownload(
  targetUrl: string,
  title: string
): Promise<NextResponse> {
  const parsed = parseMegaUrl(targetUrl);
  if (parsed.kind !== "file" || !parsed.id || !parsed.key) {
    return NextResponse.json(
      {
        success: false,
        error: "A valid Mega file URL with a #decryptionKey is required.",
      },
      { status: 400 }
    );
  }

  const derived = deriveMegaAesKeyAndIv(parsed.key);
  if (!derived) {
    return NextResponse.json(
      { success: false, error: "Invalid Mega decryption key format." },
      { status: 400 }
    );
  }

  const info = await fetchMegaFileDownloadInfo(parsed.id);
  const upstream = await fetchWithConnectTimeout(info.downloadUrl, {});

  if (!upstream.ok || !upstream.body) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch encrypted stream from Mega." },
      { status: 502 }
    );
  }

  const decipher = crypto.createDecipheriv(
    "aes-128-ctr",
    derived.aesKey,
    derived.ctrIv
  );
  const upstreamNode = Readable.fromWeb(
    upstream.body as unknown as import("node:stream/web").ReadableStream
  );
  const decryptedStream = upstreamNode.pipe(decipher);
  const contentDisposition = buildContentDisposition(title, "", `mega-${parsed.id}`);

  return new NextResponse(nodeReadableToWebStream(decryptedStream), {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      ...(info.size ? { "Content-Length": String(info.size) } : {}),
      "Content-Disposition": contentDisposition,
      "Cache-Control": "no-store",
    },
  });
}

async function handleDirectMediaStream(
  directUrl: string,
  title: string,
  ext: string
): Promise<NextResponse | null> {
  const parsedDirect = new URL(directUrl);
  if (parsedDirect.protocol !== "https:" && parsedDirect.protocol !== "http:") {
    return NextResponse.json(
      { success: false, error: "Invalid upstream media protocol." },
      { status: 400 }
    );
  }

  let upstream: Response;
  try {
    upstream = await fetchWithConnectTimeout(directUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
    });
  } catch {
    return null;
  }

  if (!upstream.ok || !upstream.body) {
    return null;
  }

  const cleanExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase() || "mp4";
  const contentDisposition = buildContentDisposition(title, cleanExt);
  const contentLength = upstream.headers.get("content-length");
  const contentType =
    upstream.headers.get("content-type") ||
    (cleanExt === "gif"
      ? "image/gif"
      : cleanExt === "png"
        ? "image/png"
        : cleanExt === "webp"
          ? "image/webp"
          : cleanExt === "jpg" || cleanExt === "jpeg"
            ? "image/jpeg"
            : "video/mp4");

  return new NextResponse(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      ...(contentLength ? { "Content-Length": contentLength } : {}),
      "Content-Disposition": contentDisposition,
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "download", 20);
  if (rateLimited) return rateLimited;
  try {
    const searchParams = request.nextUrl.searchParams;
    const tokenParam = searchParams.get("token");

    let rawUrl: string | null = null;
    let formatId = "best";
    let mode: "video" | "audio" | "image" | "file" = "video";
    let title = "socialsnap-media";
    let ext = "mp4";
    let directUrl: string | undefined;
    let expectedPlatform: PlatformId | undefined;

    if (tokenParam) {
      const decrypted = decryptTokenPayload(tokenParam);
      if (!decrypted) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid or expired encrypted download token. Please fetch the link again.",
          },
          { status: 401 }
        );
      }
      rawUrl = decrypted.url;
      formatId = decrypted.formatId;
      mode = decrypted.mode;
      title = decrypted.title;
      ext = decrypted.ext || ext;
      directUrl = decrypted.directUrl;
      expectedPlatform = decrypted.platform as PlatformId;
    } else {
      rawUrl = searchParams.get("url");
      formatId = searchParams.get("formatId") || "best";
      const m = searchParams.get("mode");
      if (m === "audio" || m === "image" || m === "file") {
        mode = m;
      }
      title = searchParams.get("title") || "socialsnap-media";
    }

    const validation = validateAndDetectUrl(rawUrl, expectedPlatform);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const targetUrl = validation.url.toString();

    if (validation.platform === "mega") {
      return handleMegaDownload(targetUrl, title);
    }

    // Stream verified direct media URLs from AES-256-GCM decrypted tokens
    if (directUrl) {
      const streamed = await handleDirectMediaStream(directUrl, title, ext);
      if (streamed) {
        return streamed;
      }
      if (mode === "image") {
        return NextResponse.json(
          { success: false, error: "Failed to stream upstream image." },
          { status: 502 }
        );
      }
    }

    const ytdlpFormatId = formatId.startsWith("tw-") ? "best" : formatId;
    return handleYtDlpDownload(targetUrl, ytdlpFormatId, mode, title);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Download request failed.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
