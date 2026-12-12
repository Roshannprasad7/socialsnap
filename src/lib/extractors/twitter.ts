import { formatDuration } from "@/lib/format-utils";
import { ExtractionResult, MediaFormat } from "@/lib/types";
import { validateAndDetectUrl } from "@/lib/url-validator";
import { extractWithYtDlp } from "./ytdlp";

interface FxTwitterFormat {
  url?: string;
  bitrate?: number;
  container?: string;
  codec?: string;
  content_type?: string;
}

interface FxTwitterVideo {
  id?: string;
  url?: string;
  thumbnail_url?: string;
  duration?: number;
  width?: number;
  height?: number;
  type?: string;
  formats?: FxTwitterFormat[];
  variants?: FxTwitterFormat[];
}

interface FxTwitterPhoto {
  url?: string;
  width?: number;
  height?: number;
}

interface FxTwitterResponse {
  code?: number;
  message?: string;
  tweet?: {
    id?: string;
    text?: string;
    author?: {
      name?: string;
      screen_name?: string;
    };
    media?: {
      videos?: FxTwitterVideo[];
      photos?: FxTwitterPhoto[];
    };
  };
}

function parseTwitterStatusTarget(rawUrl: string): {
  screenName: string;
  tweetId: string;
} | null {
  try {
    const parsed = new URL(rawUrl);
    const match = parsed.pathname.match(/^\/(?:([^/]+)\/)?status(?:es)?\/(\d+)/i);
    if (!match?.[2]) return null;
    return {
      screenName: match[1] || "i",
      tweetId: match[2],
    };
  } catch {
    return null;
  }
}

async function resolveShortTwitterUrl(rawUrl: string): Promise<string> {
  const parsed = new URL(rawUrl);
  if (parsed.hostname.toLowerCase() !== "t.co") {
    return rawUrl;
  }

  const res = await fetch(rawUrl, {
    method: "HEAD",
    redirect: "follow",
    signal: AbortSignal.timeout(10000),
  });
  const checked = validateAndDetectUrl(res.url, "twitter");
  if (!checked.valid) {
    throw new Error(checked.error);
  }
  return checked.url.toString();
}

function parseResolutionFromVariant(
  variantUrl: string,
  fallbackHeight?: number
): { width: number; height: number } | null {
  const match = variantUrl.match(/\/(\d{2,4})x(\d{2,4})\//);
  if (match) {
    return {
      width: Number(match[1]),
      height: Number(match[2]),
    };
  }
  if (fallbackHeight && fallbackHeight > 0) {
    return { width: fallbackHeight, height: fallbackHeight };
  }
  return null;
}

function buildVideoFormats(videos: FxTwitterVideo[]): MediaFormat[] {
  const formats: MediaFormat[] = [];
  const multi = videos.length > 1;

  videos.forEach((video, index) => {
    const prefix = multi ? `Clip ${index + 1} · ` : "";
    const isGif = video.type === "gif";
    const candidates = [
      ...(video.formats || []),
      ...(video.variants || []),
    ].filter((item) => {
      if (!item.url) return false;
      const isMp4 =
        item.container === "mp4" ||
        item.content_type === "video/mp4" ||
        /\.mp4(?:$|\?)/i.test(item.url);
      return isMp4;
    });

    const ranked = candidates
      .map((item) => {
        const dims = parseResolutionFromVariant(item.url!, video.height);
        const height = dims ? Math.min(dims.width, dims.height) : video.height || 0;
        return {
          url: item.url!,
          bitrate: item.bitrate || 0,
          height,
        };
      })
      .sort((a, b) => b.height - a.height || b.bitrate - a.bitrate);

    const seenKeys = new Set<string>();
    for (const variant of ranked) {
      const quality = isGif
        ? "GIF (MP4)"
        : variant.height > 0
          ? `${variant.height}p`
          : "Best MP4";
      const dedupeKey = `${index}:${quality}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      formats.push({
        id: `tw-${index + 1}-${variant.height || "best"}`,
        label: isGif ? `${prefix}X GIF (MP4)` : `${prefix}MP4 ${quality}`,
        quality,
        ext: "mp4",
        type: "video",
        hasAudio: true,
        needsMerge: false,
        directUrl: variant.url,
      });
    }

    if (seenKeys.size === 0 && video.url && /\.mp4(?:$|\?)/i.test(video.url)) {
      const quality = isGif
        ? "GIF (MP4)"
        : video.height
          ? `${Math.min(video.width || video.height, video.height)}p`
          : "Best MP4";
      formats.push({
        id: `tw-${index + 1}-direct`,
        label: isGif ? `${prefix}X GIF (MP4)` : `${prefix}MP4 ${quality}`,
        quality,
        ext: "mp4",
        type: "video",
        hasAudio: true,
        needsMerge: false,
        directUrl: video.url,
      });
    }
  });

  return formats;
}

function buildPhotoFormats(photos: FxTwitterPhoto[]): MediaFormat[] {
  const multi = photos.length > 1;
  const formats: MediaFormat[] = [];

  photos.forEach((photo, index) => {
    if (!photo.url) return;
    const prefix = multi ? `Image ${index + 1} · ` : "";
    const isPng = /\.png(?:$|\?)/i.test(photo.url);
    formats.push({
      id: `tw-img-${index + 1}`,
      label: `${prefix}Original Image`,
      quality:
        photo.width && photo.height
          ? `${photo.width}x${photo.height}`
          : "Original",
      ext: isPng ? "png" : "jpg",
      type: "image",
      hasAudio: false,
      needsMerge: false,
      directUrl: photo.url,
    });
  });

  return formats;
}

export async function extractTwitterMedia(url: string): Promise<ExtractionResult> {
  const resolvedUrl = await resolveShortTwitterUrl(url);
  const target = parseTwitterStatusTarget(resolvedUrl);

  if (target) {
    try {
      const apiUrl = `https://api.fxtwitter.com/${encodeURIComponent(target.screenName)}/status/${target.tweetId}`;
      const res = await fetch(apiUrl, {
        headers: {
          "User-Agent": "SocialSnap/1.0 (+https://socialsnap.online)",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(12000),
      });

      if (res.ok) {
        const payload = (await res.json()) as FxTwitterResponse;
        const tweet = payload.tweet;
        if (payload.code === 200 && tweet) {
          const videos = tweet.media?.videos || [];
          const photos = tweet.media?.photos || [];
          const formats = [
            ...buildVideoFormats(videos),
            ...buildPhotoFormats(photos),
          ];

          if (formats.length > 0) {
            const cleanText = tweet.text?.trim();
            const title = cleanText
              ? cleanText.slice(0, 90)
              : `X Post ${target.tweetId}`;
            const author = tweet.author?.screen_name
              ? `@${tweet.author.screen_name}`
              : tweet.author?.name;

            return {
              platform: "twitter",
              title,
              author,
              duration: formatDuration(videos[0]?.duration),
              thumbnail: videos[0]?.thumbnail_url || photos[0]?.url,
              originalUrl: resolvedUrl,
              formats,
            };
          }
        }
      }
    } catch {
      // Fall through to yt-dlp if public X metadata mirror is unavailable
    }
  }

  return extractWithYtDlp(resolvedUrl, "twitter");
}
