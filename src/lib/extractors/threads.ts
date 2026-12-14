import { ExtractionResult, MediaFormat } from "@/lib/types";
import { extractWithYtDlp } from "./ytdlp";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function extractMetaTag(html: string, property: string): string | undefined {
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
      "i"
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`,
      "i"
    ),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) {
      return m[1]
        .replace(/&amp;/g, "&")
        .replace(/&#x26;/gi, "&")
        .replace(/&#0?38;/g, "&")
        .replace(/\\u0026/gi, "&");
    }
  }
  return undefined;
}

export async function extractThreadsMedia(url: string): Promise<ExtractionResult> {
  // Prefer yt-dlp for Threads videos and reels
  try {
    return await extractWithYtDlp(url, "threads");
  } catch {
    // Fallback to public HTML metadata for Threads image / media posts
  }

  const res = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(
      `Threads returned status ${res.status}. Ensure the post is public and try again.`
    );
  }

  const html = await res.text();
  const title =
    extractMetaTag(html, "og:title") ||
    extractMetaTag(html, "twitter:title") ||
    "Threads Post";
  const ogVideo =
    extractMetaTag(html, "og:video:secure_url") || extractMetaTag(html, "og:video");
  const ogImage = extractMetaTag(html, "og:image");

  const threadsHeaders = { Referer: "https://www.threads.net/" };
  const formats: MediaFormat[] = [];
  if (ogVideo) {
    formats.push({
      id: "threads-video",
      label: "Download Threads Video (MP4)",
      quality: "Original HD",
      ext: "mp4",
      type: "video",
      hasAudio: true,
      directUrl: ogVideo,
      httpHeaders: threadsHeaders,
    });
  }

  if (ogImage) {
    const extMatch = ogImage.match(/\.(jpg|jpeg|png|webp)(?:$|\?)/i);
    const ext = extMatch?.[1]?.toLowerCase() || "jpg";
    formats.push({
      id: "threads-image",
      label: `Download Post Image (${ext.toUpperCase()})`,
      quality: "Original Image",
      ext,
      type: "image",
      directUrl: ogImage,
      httpHeaders: threadsHeaders,
    });
  }

  if (formats.length === 0) {
    throw new Error(
      "No public video or image was found for this Threads link."
    );
  }

  return {
    platform: "threads",
    title,
    author: "Threads",
    thumbnail: ogImage,
    originalUrl: url,
    formats,
  };
}
