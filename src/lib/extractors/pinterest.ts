import { ExtractionResult, MediaFormat } from "@/lib/types";
import { extractWithYtDlp } from "./ytdlp";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function isAllowedPinterestHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === "pin.it" ||
    lower === "pinterest.com" ||
    lower.endsWith(".pinterest.com") ||
    lower.includes("pinterest.") ||
    lower.endsWith(".pinimg.com")
  );
}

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
    if (m?.[1]) return m[1].replace(/&amp;/g, "&");
  }
  return undefined;
}

function toOriginalPinimgUrl(url: string): string {
  return url.replace(
    /https:\/\/i\.pinimg\.com\/\d+x(?:_\w+)?\//i,
    "https://i.pinimg.com/originals/"
  );
}

async function urlExists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(6000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function extractPinterestMedia(url: string): Promise<ExtractionResult> {
  // Resolve pin.it shortlinks cleanly
  let targetUrl = url;
  const initialParsed = new URL(url);
  if (initialParsed.hostname.toLowerCase() === "pin.it") {
    const redirectRes = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(12000),
    });
    if (redirectRes.url) {
      const finalHost = new URL(redirectRes.url).hostname;
      if (!isAllowedPinterestHost(finalHost)) {
        throw new Error("Short link did not resolve to Pinterest.");
      }
      targetUrl = redirectRes.url;
    }
  }

  const pageRes = await fetch(targetUrl, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "text/html,application/xhtml+xml",
      "Accept-Language": "en-US,en;q=0.9",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!pageRes.ok) {
    throw new Error(`Pinterest returned status ${pageRes.status}. Ensure the Pin is public.`);
  }

  const html = await pageRes.text();
  const normalizedHtml = html.replace(/\\\//g, "/");
  const title =
    extractMetaTag(html, "og:title") ||
    extractMetaTag(html, "twitter:title") ||
    "Pinterest Pin";
  const ogImage = extractMetaTag(html, "og:image");
  const ogVideo =
    extractMetaTag(html, "og:video:url") ||
    extractMetaTag(html, "og:video:secure_url") ||
    extractMetaTag(html, "og:video");

  const formats: MediaFormat[] = [];
  const pinHeaders = { Referer: "https://www.pinterest.com/" };

  // 1. Check for GIFs embedded in page or pinimg URLs
  const gifMatches = Array.from(
    new Set(
      normalizedHtml.match(/https:\/\/i\.pinimg\.com\/(?:originals|\d+x)\/[^"'\s\\]+\.gif/gi) || []
    )
  );
  if (gifMatches.length > 0) {
    const bestGif =
      gifMatches.find((u) => u.includes("/originals/")) ||
      toOriginalPinimgUrl(gifMatches[0]);
    const verifiedGif = (await urlExists(bestGif)) ? bestGif : gifMatches[0];
    formats.push({
      id: "pinterest-gif",
      label: "Download Animated GIF",
      quality: "Original GIF",
      ext: "gif",
      type: "image",
      directUrl: verifiedGif,
      httpHeaders: pinHeaders,
    });
  }

  // 2. Check for video stream (.mp4) via HTML or fallback to yt-dlp for HLS video Pins
  const mp4Matches = Array.from(
    new Set(
      normalizedHtml.match(/https:\/\/v\d*\.pinimg\.com\/videos\/[^"'\s\\]+\.mp4/gi) || []
    )
  );
  const videoUrl = ogVideo?.endsWith(".mp4")
    ? ogVideo
    : mp4Matches.find((u) => u.includes("720p") || u.includes("1080p")) || mp4Matches[0];
  if (videoUrl) {
    formats.push({
      id: "pinterest-video",
      label: "Download Pin Video (MP4)",
      quality: "HD MP4",
      ext: "mp4",
      type: "video",
      hasAudio: true,
      directUrl: videoUrl,
      httpHeaders: pinHeaders,
    });
  }

  // 3. Extract high-res Pin image (JPG / PNG / WEBP)
  const pinimgCandidates = Array.from(
    new Set(
      normalizedHtml.match(
        /https:\/\/i\.pinimg\.com\/(?:originals|736x|564x)\/[^"'\s\\]+\.(?:jpg|jpeg|png|webp)/gi
      ) || []
    )
  );
  const baseImage =
    pinimgCandidates.find((u) => u.includes("/originals/")) ||
    ogImage ||
    pinimgCandidates[0];

  if (baseImage) {
    const originalCandidate = toOriginalPinimgUrl(baseImage);
    const useOriginal =
      originalCandidate !== baseImage && (await urlExists(originalCandidate));
    const finalImageUrl = useOriginal ? originalCandidate : baseImage;
    const extMatch = finalImageUrl.match(/\.(jpg|jpeg|png|webp)(?:$|\?)/i);
    const ext = extMatch?.[1]?.toLowerCase() || "jpg";

    if (!finalImageUrl.toLowerCase().endsWith(".gif")) {
      formats.push({
        id: "pinterest-image",
        label: `Download High-Res Image (${ext.toUpperCase()})`,
        quality: finalImageUrl.includes("/originals/") ? "Original Resolution" : "HD Image",
        ext,
        type: "image",
        directUrl: finalImageUrl,
        httpHeaders: pinHeaders,
      });
    }
  }

  // Run yt-dlp when no formats were found OR when HTML hints at an HLS video Pin without an .mp4 URL
  const hasVideoHint =
    !videoUrl &&
    (/\.m3u8|v\d*\.pinimg\.com\/videos\/|"video_list"/i.test(normalizedHtml) || Boolean(ogVideo));
  if (formats.length === 0 || hasVideoHint) {
    try {
      const ytResult = await extractWithYtDlp(targetUrl, "pinterest");
      if (formats.length === 0) {
        return ytResult;
      }
      const ytVideoFormats = ytResult.formats.filter((f) => f.type === "video");
      if (ytVideoFormats.length > 0) {
        formats.unshift(...ytVideoFormats);
      }
    } catch {
      if (formats.length === 0) {
        throw new Error(
          "Could not find downloadable images, GIFs, or videos on this Pinterest link."
        );
      }
    }
  }

  return {
    platform: "pinterest",
    title,
    author: "Pinterest Pin",
    thumbnail: ogImage || formats[0]?.directUrl,
    originalUrl: targetUrl,
    formats,
  };
}
