import { headers } from "next/headers";
import { SITE_CONFIG } from "@/lib/platforms";

/**
 * Resolve the canonical public base URL for SEO endpoints (sitemap, robots)
 * using explicit env overrides first, then forwarded proxy headers, then fallback.
 */
export async function resolveBaseUrl(): Promise<string> {
  const configured =
    process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || SITE_CONFIG.url;
  if (configured && !configured.includes("localhost")) {
    return configured.replace(/\/+$/, "");
  }
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") || h.get("host");
    const proto = h.get("x-forwarded-proto") || "https";
    if (host && !host.startsWith("localhost") && !host.startsWith("127.0.0.1")) {
      return `${proto}://${host}`;
    }
  } catch {
    // Fallback when called outside a request context
  }
  return configured.replace(/\/+$/, "");
}
