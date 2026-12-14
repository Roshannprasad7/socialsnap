import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { formatBytes, formatDuration } from "@/lib/format-utils";
import { ExtractionResult, MediaFormat, PlatformId } from "@/lib/types";
import { cacheYtDlpInfoJson } from "./stream-cache";

const execFileAsync = promisify(execFile);

interface YtDlpRawFormat {
  format_id?: string;
  ext?: string;
  vcodec?: string;
  acodec?: string;
  height?: number;
  width?: number;
  tbr?: number;
  abr?: number;
  filesize?: number;
  filesize_approx?: number;
  url?: string;
  format_note?: string;
  http_headers?: Record<string, string>;
}

interface YtDlpJson {
  title?: string;
  uploader?: string;
  channel?: string;
  uploader_id?: string;
  duration?: number;
  thumbnail?: string;
  http_headers?: Record<string, string>;
  formats?: YtDlpRawFormat[];
}

export function getYtDlpBinary(): string {
  return process.env.YTDLP_PATH || "yt-dlp";
}

/** Shared yt-dlp options for current YouTube clients and optional owner-provided cookies.
 * Cookies must be supplied as a server-side Netscape-format file; never accept them from clients.
 */
export function getYtDlpRuntimeArgs(): string[] {
  const args: string[] = [];
  const jsRuntime = process.env.YTDLP_JS_RUNTIME;
  const cookiesFile = process.env.YOUTUBE_COOKIES_FILE;

  if (jsRuntime) args.push("--js-runtimes", jsRuntime);
  if (cookiesFile) args.push("--cookies", cookiesFile);
  return args;
}

function formatQualityLabel(res: number): string {
  if (res >= 4320) return "8K (4320p)";
  if (res >= 2160) return "4K (2160p)";
  if (res >= 1440) return "2K (1440p)";
  return `${res}p`;
}

const SAFE_UPSTREAM_HEADER_KEYS = new Set([
  "user-agent",
  "referer",
  "origin",
  "accept",
  "accept-language",
]);

const PLATFORM_DEFAULT_REFERER: Partial<Record<PlatformId, string>> = {
  tiktok: "https://www.tiktok.com/",
  instagram: "https://www.instagram.com/",
  reddit: "https://www.reddit.com/",
  pinterest: "https://www.pinterest.com/",
  threads: "https://www.threads.net/",
  dailymotion: "https://www.dailymotion.com/",
};

function pickSafeHttpHeaders(
  formatHeaders: Record<string, string> | undefined,
  rootHeaders: Record<string, string> | undefined,
  platform: PlatformId
): Record<string, string> | undefined {
  const merged = { ...(rootHeaders || {}), ...(formatHeaders || {}) };
  const safe: Record<string, string> = {};
  for (const [key, value] of Object.entries(merged)) {
    const lower = key.toLowerCase();
    if (SAFE_UPSTREAM_HEADER_KEYS.has(lower) && typeof value === "string" && value) {
      safe[key] = value;
    }
  }
  const hasReferer = Object.keys(safe).some((k) => k.toLowerCase() === "referer");
  if (!hasReferer && PLATFORM_DEFAULT_REFERER[platform]) {
    safe.Referer = PLATFORM_DEFAULT_REFERER[platform]!;
  }
  return Object.keys(safe).length > 0 ? safe : undefined;
}

function normalizeYtDlpFormats(
  rawFormats: YtDlpRawFormat[],
  platform: PlatformId,
  rootHeaders?: Record<string, string>
): {
  formats: MediaFormat[];
  maxResolution: number;
} {
  const videoCandidates = new Map<number, { format: YtDlpRawFormat; hasAudio: boolean }>();
  let bestAudio: YtDlpRawFormat | null = null;

  for (const f of rawFormats) {
    if (!f.format_id) continue;
    const hasVideo = Boolean(f.vcodec && f.vcodec !== "none");
    // Combined progressive streams on Instagram/TikTok/Dailymotion often omit `acodec`,
    // whereas video-only DASH tracks explicitly report `acodec === "none"`.
    const isVideoOnly = f.acodec === "none";
    const hasAudio = !isVideoOnly;
    const resolution =
      f.width && f.height ? Math.min(f.width, f.height) : f.height;

    if (hasVideo && resolution && resolution >= 240) {
      const existing = videoCandidates.get(resolution);
      const isMp4 = f.ext === "mp4";
      const currentScore =
        (hasAudio ? 10000 : 0) + (isMp4 ? 1000 : 0) + (f.tbr || 0);
      const existingScore = existing
        ? (existing.hasAudio ? 10000 : 0) +
          (existing.format.ext === "mp4" ? 1000 : 0) +
          (existing.format.tbr || 0)
        : -1;

      if (currentScore > existingScore) {
        videoCandidates.set(resolution, { format: f, hasAudio });
      }
    } else if (!hasVideo && f.acodec && f.acodec !== "none") {
      const score = (f.ext === "m4a" ? 500 : 0) + (f.abr || f.tbr || 0);
      const bestScore = bestAudio
        ? (bestAudio.ext === "m4a" ? 500 : 0) + (bestAudio.abr || bestAudio.tbr || 0)
        : -1;
      if (score > bestScore) {
        bestAudio = f;
      }
    }
  }

  const sortedHeights = Array.from(videoCandidates.keys()).sort((a, b) => b - a);
  const results: MediaFormat[] = [];

  for (const height of sortedHeights.slice(0, 7)) {
    const entry = videoCandidates.get(height);
    if (!entry) continue;
    const { format, hasAudio } = entry;
    const qualityLabel = formatQualityLabel(height);
    const shouldAppendAudio = !hasAudio && bestAudio !== null;

    const canDirectStream =
      hasAudio &&
      platform !== "youtube" &&
      Boolean(format.url) &&
      /^https?:\/\//i.test(format.url!) &&
      !/\.m3u8(?:$|\?)/i.test(format.url!) &&
      !format.url!.includes("manifest") &&
      !format.url!.includes(".mpd");

    results.push({
      id: shouldAppendAudio ? `${format.format_id!}+bestaudio` : format.format_id!,
      label: `MP4 ${qualityLabel}`,
      quality: qualityLabel,
      ext: "mp4",
      type: "video",
      hasAudio: true,
      needsMerge: shouldAppendAudio,
      fileSize: formatBytes(format.filesize || format.filesize_approx),
      directUrl: canDirectStream ? format.url : undefined,
      httpHeaders: canDirectStream
        ? pickSafeHttpHeaders(format.http_headers, rootHeaders, platform)
        : undefined,
    });
  }

  if (results.length === 0 && rawFormats.some((f) => f.ext === "mp4" || f.vcodec !== "none")) {
    results.push({
      id: "best",
      label: "MP4 Best Quality",
      quality: "Best Available",
      ext: "mp4",
      type: "video",
      hasAudio: true,
      needsMerge: true,
    });
  }

  if (bestAudio?.format_id) {
    results.push({
      id: bestAudio.format_id,
      label: "Audio Only (MP3)",
      quality: bestAudio.abr ? `${Math.round(bestAudio.abr)} kbps` : "Best Audio",
      ext: "mp3",
      type: "audio",
      hasAudio: true,
      needsMerge: true,
      fileSize: formatBytes(bestAudio.filesize || bestAudio.filesize_approx),
    });
  }

  return {
    formats: results,
    maxResolution: sortedHeights[0] || 0,
  };
}

export async function extractWithYtDlp(
  url: string,
  platform: PlatformId
): Promise<ExtractionResult> {
  const binary = getYtDlpBinary();
  const args = [
    ...getYtDlpRuntimeArgs(),
    "--dump-single-json",
    "--no-warnings",
    "--no-playlist",
    "--skip-download",
    "--geo-bypass",
    "--socket-timeout",
    "15",
    url,
  ];

  let stdout = "";
  try {
    const result = await execFileAsync(binary, args, {
      timeout: 30000,
      maxBuffer: 10 * 1024 * 1024,
    });
    stdout = result.stdout;
  } catch (err: unknown) {
    const errorObj = err as { code?: string; stderr?: string; message?: string };
    if (errorObj.code === "ENOENT") {
      throw new Error(
        "yt-dlp binary not found on the server. Install yt-dlp or set YTDLP_PATH in .env."
      );
    }
    const stderr = errorObj.stderr || errorObj.message || "";
    const detail = stderr.split("\n").find((line) => line.includes("ERROR:")) || "";
    const upstreamMessage = detail.replace(/^.*ERROR:\s*/, "");

    // YouTube may challenge requests originating from shared/datacenter IPs.
    // Do not retry, disguise the client, or attempt to defeat the challenge.
    const isYouTubeVerification =
      platform === "youtube" &&
      /confirm you.?re not a bot|not a bot|sign in to confirm|bot verification|captcha|cookies are no longer valid/i.test(
        stderr
      );

    if (isYouTubeVerification) {
      throw new Error(
        "YouTube is requiring an account or bot verification for this request. This can happen with server-hosted downloaders and cannot be fixed by changing the video URL. Try again later, or use YouTube's official sharing, embedding, or YouTube Studio download options for content you own."
      );
    }

    throw new Error(
      upstreamMessage ||
        "Unable to extract media from this URL. Ensure the post is public and try again."
    );
  }

  cacheYtDlpInfoJson(url, stdout);

  const parsed = JSON.parse(stdout) as YtDlpJson;
  const { formats, maxResolution } = normalizeYtDlpFormats(
    parsed.formats || [],
    platform,
    parsed.http_headers
  );

  if (formats.length === 0) {
    throw new Error("No downloadable video or audio formats were found for this link.");
  }

  let notice: string | undefined;
  if (platform === "youtube" && maxResolution > 0 && maxResolution < 4320) {
    if (maxResolution >= 2160) {
      notice =
        "8K (4320p) is not available for this video — showing highest available quality up to 4K (2160p).";
    } else {
      notice = `8K and 4K are not available for this video — showing highest available quality (${formatQualityLabel(maxResolution)}).`;
    }
  }

  return {
    platform,
    title: parsed.title || `${platform} media`,
    author: parsed.uploader || parsed.channel || parsed.uploader_id,
    duration: formatDuration(parsed.duration),
    thumbnail: parsed.thumbnail,
    originalUrl: url,
    formats,
    notice,
  };
}
