import crypto from "node:crypto";
import { formatBytes } from "@/lib/format-utils";
import { ExtractionResult, MediaFormat, PlatformId } from "@/lib/types";

interface ExternalExtractorResponse {
  title?: string;
  author?: string;
  thumbnail?: string;
  duration?: string;
  notice?: string;
  formats?: MediaFormat[];
  error?: string;
}

async function callExternalExtractor(
  endpoint: string,
  url: string,
  platform: PlatformId
): Promise<ExtractionResult> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, platform }),
    signal: AbortSignal.timeout(20000),
  });

  const payload = (await response.json()) as ExternalExtractorResponse;
  if (!response.ok || payload.error) {
    throw new Error(
      payload.error || `External ${platform} extractor returned status ${response.status}.`
    );
  }

  return {
    platform,
    title: payload.title || `${platform} File`,
    author: payload.author,
    thumbnail: payload.thumbnail,
    duration: payload.duration,
    originalUrl: url,
    formats: payload.formats || [],
    notice: payload.notice,
  };
}

function decodeMegaBase64Url(input: string): Buffer {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + padding, "base64");
}

export function deriveMegaAesKeyAndIv(keyB64: string): {
  aesKey: Buffer;
  ctrIv: Buffer;
} | null {
  try {
    const rawKey = decodeMegaBase64Url(keyB64);
    if (rawKey.length < 32) return null;

    const aesKey = Buffer.alloc(16);
    for (let i = 0; i < 16; i += 1) {
      aesKey[i] = rawKey[i] ^ rawKey[i + 16];
    }

    const ctrIv = Buffer.concat([rawKey.subarray(16, 24), Buffer.alloc(8, 0)]);
    return { aesKey, ctrIv };
  } catch {
    return null;
  }
}

function decryptMegaAttributes(atB64: string, aesKey: Buffer): { n?: string } | null {
  try {
    const encrypted = decodeMegaBase64Url(atB64);
    const decipher = crypto.createDecipheriv("aes-128-cbc", aesKey, Buffer.alloc(16, 0));
    decipher.setAutoPadding(false);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    const text = decrypted.toString("utf8").replace(/\0+$/g, "");
    if (!text.startsWith("MEGA")) return null;
    return JSON.parse(text.slice(4)) as { n?: string };
  } catch {
    return null;
  }
}

export function parseMegaUrl(rawUrl: string): {
  kind: "file" | "folder" | "unknown";
  id?: string;
  key?: string;
} {
  try {
    const parsed = new URL(rawUrl);
    const hash = parsed.hash.replace(/^#/, "");
    // Modern format: https://mega.nz/file/<id>#<key> or /folder/<id>#<key>
    const pathMatch = parsed.pathname.match(/^\/(file|folder)\/([A-Za-z0-9_-]+)/);
    if (pathMatch) {
      return {
        kind: pathMatch[1] as "file" | "folder",
        id: pathMatch[2],
        key: hash.split("/")[0] || undefined,
      };
    }

    // Legacy format: https://mega.co.nz/#!<id>!<key> or #F!<id>!<key>
    if (hash.startsWith("!")) {
      const [, id, key] = hash.split("!");
      return { kind: "file", id, key };
    }
    if (hash.startsWith("F!")) {
      const [, id, key] = hash.split("!");
      return { kind: "folder", id, key };
    }
  } catch {
    // ignore
  }
  return { kind: "unknown" };
}

export async function fetchMegaFileDownloadInfo(fileId: string): Promise<{
  size: number;
  at: string;
  downloadUrl: string;
}> {
  const res = await fetch("https://g.api.mega.co.nz/cs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify([{ a: "g", g: 1, p: fileId }]),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`Mega API request failed with status ${res.status}.`);
  }

  const data = (await res.json()) as Array<
    number | { s?: number; at?: string; g?: string; e?: number }
  >;

  const item = data[0];
  if (typeof item === "number" || !item || !item.g || !item.at) {
    throw new Error(
      "Mega file is unavailable, removed, or temporarily rate-limited by Mega."
    );
  }

  return {
    size: item.s || 0,
    at: item.at,
    downloadUrl: item.g,
  };
}

export async function extractMegaLink(url: string): Promise<ExtractionResult> {
  const externalEndpoint = process.env.MEGA_EXTRACTOR_URL;
  if (externalEndpoint) {
    return callExternalExtractor(externalEndpoint, url, "mega");
  }

  const parsed = parseMegaUrl(url);
  if (parsed.kind === "unknown" || !parsed.id) {
    throw new Error(
      "Invalid Mega link. Expected a URL like https://mega.nz/file/<id>#<key>."
    );
  }

  if (parsed.kind === "folder") {
    return {
      platform: "mega",
      title: `Mega Shared Folder (${parsed.id})`,
      originalUrl: url,
      formats: [],
      requiresSetup: true,
      notice:
        "Mega folder archives require a dedicated worker (MEGA_EXTRACTOR_URL) to enumerate and package multiple encrypted files. Single public file links (mega.nz/file/...) are supported natively.",
    };
  }

  const info = await fetchMegaFileDownloadInfo(parsed.id);
  let fileName = `mega-file-${parsed.id}`;
  let ext = "bin";

  if (parsed.key) {
    const derived = deriveMegaAesKeyAndIv(parsed.key);
    if (derived) {
      const attrs = decryptMegaAttributes(info.at, derived.aesKey);
      if (attrs?.n) {
        fileName = attrs.n;
        const dotIdx = fileName.lastIndexOf(".");
        if (dotIdx > 0 && dotIdx < fileName.length - 1) {
          ext = fileName.slice(dotIdx + 1).toLowerCase();
        }
      }
    }
  }

  if (!parsed.key) {
    return {
      platform: "mega",
      title: fileName,
      originalUrl: url,
      formats: [],
      requiresSetup: true,
      notice:
        "This Mega link is missing the #decryptionKey fragment after '#'. Paste the full URL including '#...' to decrypt and download the file.",
    };
  }

  return {
    platform: "mega",
    title: fileName,
    author: "Mega.nz Public File",
    originalUrl: url,
    formats: [
      {
        id: "mega-direct",
        label: `Download ${ext.toUpperCase()} File`,
        quality: "Original Encrypted Source (Decrypted on Stream)",
        ext,
        type: "file",
        fileSize: formatBytes(info.size),
      },
    ],
  };
}
