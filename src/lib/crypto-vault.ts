import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ALGORITHM = "aes-256-gcm";
const DEFAULT_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const KEY_FILE_PATH = path.join(os.tmpdir(), ".snapvault-vault-key");

declare global {
  var __snapvaultKey: Buffer | undefined;
  var __snapvaultKeyWarned: boolean | undefined;
}

function getVaultKey(): Buffer {
  const secret = process.env.APP_ENCRYPTION_KEY?.trim();
  if (secret && secret.length >= 16) {
    return crypto.createHash("sha256").update(secret).digest();
  }

  if (process.env.NODE_ENV === "production" && !globalThis.__snapvaultKeyWarned) {
    globalThis.__snapvaultKeyWarned = true;
    console.warn(
      "[crypto-vault] APP_ENCRYPTION_KEY is unset or shorter than 16 chars; falling back to local ephemeral key."
    );
  }

  if (globalThis.__snapvaultKey) {
    return globalThis.__snapvaultKey;
  }

  // Share generated fallback key across Next.js route bundles and dev workers
  try {
    if (fs.existsSync(KEY_FILE_PATH)) {
      const hex = fs.readFileSync(KEY_FILE_PATH, "utf8").trim();
      if (/^[0-9a-f]{64}$/i.test(hex)) {
        globalThis.__snapvaultKey = Buffer.from(hex, "hex");
        return globalThis.__snapvaultKey;
      }
    }
    const generated = crypto.randomBytes(32);
    fs.writeFileSync(KEY_FILE_PATH, generated.toString("hex"), { mode: 0o600 });
    globalThis.__snapvaultKey = generated;
    return generated;
  } catch {
    globalThis.__snapvaultKey = crypto.randomBytes(32);
    return globalThis.__snapvaultKey;
  }
}

export interface DownloadTokenPayload {
  url: string;
  platform: string;
  formatId: string;
  mode: "video" | "audio" | "image" | "file";
  title: string;
  ext?: string;
  directUrl?: string;
  httpHeaders?: Record<string, string>;
  start?: number;
  end?: number;
  crop?: "vertical" | "blurfit" | "original";
  captions?: Array<{ start: number; end: number; text: string }>;
  exp: number;
}

export function encryptTokenPayload(
  payload: Omit<DownloadTokenPayload, "exp">,
  ttlMs = DEFAULT_TTL_MS
): string {
  const key = getVaultKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const data: DownloadTokenPayload = {
    ...payload,
    exp: Date.now() + ttlMs,
  };
  const plaintext = Buffer.from(JSON.stringify(data), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function decryptTokenPayload(token: string): DownloadTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const iv = Buffer.from(parts[0], "base64url");
    const authTag = Buffer.from(parts[1], "base64url");
    const ciphertext = Buffer.from(parts[2], "base64url");

    if (iv.length !== 12 || authTag.length !== 16 || ciphertext.length === 0) {
      return null;
    }

    const decipher = crypto.createDecipheriv(ALGORITHM, getVaultKey(), iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);

    const parsed = JSON.parse(decrypted.toString("utf8")) as DownloadTokenPayload;
    if (!parsed.url || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
