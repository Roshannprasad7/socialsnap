import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { formatBytes, formatDuration } from "@/lib/format-utils";
import { ExtractionResult, MediaFormat, PlatformId } from "@/lib/types";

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
}

interface YtDlpJson {
  title?: string;
  uploader?: string;
  channel?: string;
  uploader_id?: string;
  duration?: number;
  thumbnail?: string;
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

function normalizeYtDlpFormats(
  rawFormats: YtDlpRawFormat[],
  platform: PlatformId
): {
  formats: MediaFormat[];
  maxResolution: number;
} {
  const videoCandidates = new Map<number, { format: YtDlpRawFormat; hasAudio: boolean }>();
  let bestAudio: YtDlpRawFormat | null = null;

  for (const f of rawFormats) {
    if (!f.format_id) continue;
    const hasVideo = Boolean(f.vcodec && f.vcodec !== "none");
    const hasAudio = Boolean(f.acodec && f.acodec !== "none");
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
    } else if (!hasVideo && hasAudio) {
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

    const canDirectStream =
      hasAudio &&
      platform !== "youtube" &&
      Boolean(format.url) &&
      /^https?:\/\//i.test(format.url!) &&
      !/\.m3u8(?:$|\?)/i.test(format.url!) &&
      !format.url!.includes("manifest");

    results.push({
      id: hasAudio ? format.format_id! : `${format.format_id!}+bestaudio`,
      label: `MP4 ${qualityLabel}`,
      quality: qualityLabel,
      ext: "mp4",
      type: "video",
      hasAudio: true,
      needsMerge: !hasAudio,
      fileSize: formatBytes(format.filesize || format.filesize_approx),
      directUrl: canDirectStream ? format.url : undefined,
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

  const parsed = JSON.parse(stdout) as YtDlpJson;
  const { formats, maxResolution } = normalizeYtDlpFormats(
    parsed.formats || [],
    platform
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
