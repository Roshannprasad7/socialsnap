import { encryptTokenPayload } from "@/lib/crypto-vault";
import { ExtractionResult, PlatformId } from "@/lib/types";
import { extractMegaLink } from "./cloud";
import { extractPinterestMedia } from "./pinterest";
import { extractThreadsMedia } from "./threads";
import { extractTwitterMedia } from "./twitter";
import { extractWithYtDlp } from "./ytdlp";

export async function extractMedia(
  url: string,
  platform: PlatformId
): Promise<ExtractionResult> {
  let result: ExtractionResult;

  switch (platform) {
    case "twitter":
      result = await extractTwitterMedia(url);
      break;
    case "youtube":
    case "instagram":
    case "tiktok":
    case "reddit":
    case "dailymotion":
      result = await extractWithYtDlp(url, platform);
      break;
    case "pinterest":
      result = await extractPinterestMedia(url);
      break;
    case "threads":
      result = await extractThreadsMedia(url);
      break;
    case "mega":
      result = await extractMegaLink(url);
      break;
    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }

  // Seal download parameters & upstream direct URLs inside AES-256-GCM tokens
  result.formats = result.formats.map((format) => {
    const token = encryptTokenPayload({
      url: result.originalUrl,
      platform: result.platform,
      formatId: format.id,
      mode: format.type,
      title: result.title,
      ext: format.ext,
      directUrl: format.directUrl,
      httpHeaders: format.httpHeaders,
    });
    const safeFormat = { ...format, token };
    delete safeFormat.directUrl;
    delete safeFormat.httpHeaders;
    return safeFormat;
  });

  return result;
}
