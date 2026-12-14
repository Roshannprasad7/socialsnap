import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { getYtDlpBinary, getYtDlpRuntimeArgs } from "./ytdlp";

const execFileAsync = promisify(execFile);
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_INFO_CACHE_ENTRIES = 40;

interface StreamCacheEntry {
  urls: string[];
  fetchedAt: number;
}

interface InfoJsonCacheEntry {
  rawJson: string;
  fetchedAt: number;
}

declare global {
  var __snapvaultStreamCache: Map<string, StreamCacheEntry> | undefined;
  var __snapvaultStreamInflight: Map<string, Promise<string[]>> | undefined;
  var __snapvaultInfoCache: Map<string, InfoJsonCacheEntry> | undefined;
}

function getCache(): Map<string, StreamCacheEntry> {
  if (!globalThis.__snapvaultStreamCache) {
    globalThis.__snapvaultStreamCache = new Map();
  }
  return globalThis.__snapvaultStreamCache;
}

function getInflight(): Map<string, Promise<string[]>> {
  if (!globalThis.__snapvaultStreamInflight) {
    globalThis.__snapvaultStreamInflight = new Map();
  }
  return globalThis.__snapvaultStreamInflight;
}

function getInfoCache(): Map<string, InfoJsonCacheEntry> {
  if (!globalThis.__snapvaultInfoCache) {
    globalThis.__snapvaultInfoCache = new Map();
  }
  return globalThis.__snapvaultInfoCache;
}

/**
 * Cache raw yt-dlp JSON metadata briefly so subsequent downloads can reuse
 * --load-info-json without paying the 4-8s page & JS extraction penalty twice.
 */
export function cacheYtDlpInfoJson(targetUrl: string, rawJson: string): void {
  const cache = getInfoCache();
  if (cache.size >= MAX_INFO_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(targetUrl, { rawJson, fetchedAt: Date.now() });
}

export function getCachedYtDlpInfoJson(targetUrl: string): string | null {
  const cache = getInfoCache();
  const entry = cache.get(targetUrl);
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > CACHE_TTL_MS) {
    cache.delete(targetUrl);
    return null;
  }
  return entry.rawJson;
}

export async function getCachedOrResolveStreamUrls(
  targetUrl: string,
  qualityTier: "fast" | "hd" = "fast"
): Promise<string[]> {
  const key = `${qualityTier}:${targetUrl}`;
  const cache = getCache();
  const cached = cache.get(key);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.urls;
  }

  const inflight = getInflight();
  const existingPromise = inflight.get(key);
  if (existingPromise) {
    return existingPromise;
  }

  const formatSelector =
    qualityTier === "fast"
      ? "best[height<=360][ext=mp4]/bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best"
      : "best[height<=720][ext=mp4]/bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best";

  const promise = (async () => {
    try {
      const { stdout } = await execFileAsync(
        getYtDlpBinary(),
        [
          ...getYtDlpRuntimeArgs(),
          "--no-warnings",
          "--no-playlist",
          "--geo-bypass",
          "--socket-timeout",
          "10",
          "-g",
          "-f",
          formatSelector,
          targetUrl,
        ],
        { timeout: 25000, maxBuffer: 2 * 1024 * 1024 }
      );

      const urls = stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.startsWith("http"));

      if (urls.length > 0 && urls.length <= 2) {
        cache.set(key, { urls, fetchedAt: Date.now() });
      }
      return urls;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  return promise;
}

export function prewarmYouTubeStreamUrls(targetUrl: string): void {
  getCachedOrResolveStreamUrls(targetUrl, "fast").catch(() => {});
}
