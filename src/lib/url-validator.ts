import { z } from "zod";
import { PLATFORMS } from "./platforms";
import { PlatformId } from "./types";

const urlSchema = z.string().trim().min(4).max(2048);

const PRIVATE_IP_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
];

function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "::1" ||
    lower === "[::1]" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }
  return PRIVATE_IP_PATTERNS.some((pattern) => pattern.test(lower));
}

function matchesHost(hostname: string, allowedHost: string): boolean {
  const clean = hostname.toLowerCase().replace(/^www\./, "");
  const target = allowedHost.toLowerCase().replace(/^www\./, "");
  return clean === target || clean.endsWith(`.${target}`);
}

export function detectPlatformFromUrl(parsed: URL): PlatformId | null {
  const host = parsed.hostname.toLowerCase();
  if (/^(?:[a-z0-9-]+\.)*pinterest\.[a-z]{2,}(?:\.[a-z]{2,})?$/.test(host)) {
    return "pinterest";
  }
  for (const platform of PLATFORMS) {
    if (platform.hostnames.some((allowed) => matchesHost(host, allowed))) {
      return platform.id;
    }
  }
  return null;
}

export type UrlValidationResult =
  | {
      valid: true;
      url: URL;
      platform: PlatformId;
    }
  | {
      valid: false;
      error: string;
    };

export function validateAndDetectUrl(
  rawUrl: unknown,
  expectedPlatform?: PlatformId
): UrlValidationResult {
  const cleanedInput =
    typeof rawUrl === "string"
      ? rawUrl.replace(/[\u200B-\u200D\uFEFF]/g, "")
      : rawUrl;
  const parsedInput = urlSchema.safeParse(cleanedInput);
  if (!parsedInput.success) {
    return { valid: false, error: "Please enter a valid media URL." };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(parsedInput.data);
  } catch {
    return {
      valid: false,
      error: "Invalid URL format. Include https:// at the beginning.",
    };
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    return { valid: false, error: "Only HTTP and HTTPS URLs are supported." };
  }

  if (isBlockedHost(parsedUrl.hostname)) {
    return { valid: false, error: "Private or local network URLs are blocked." };
  }

  const detected = detectPlatformFromUrl(parsedUrl);
  if (!detected) {
    return {
      valid: false,
      error:
        "Unsupported domain. Supported platforms: YouTube, TikTok, Instagram, Twitter/X, Reddit, Pinterest, Threads, Dailymotion, and Mega.",
    };
  }

  if (expectedPlatform && detected !== expectedPlatform) {
    return {
      valid: false,
      error: `This link belongs to ${detected}, not ${expectedPlatform}. Use the matching downloader or the main hub.`,
    };
  }

  return {
    valid: true,
    url: parsedUrl,
    platform: detected,
  };
}
