export function formatBytes(bytes?: number | null): string | undefined {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return undefined;
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value >= 10 || unitIndex === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unitIndex]}`;
}

export function formatDuration(seconds?: number | null): string | undefined {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return undefined;
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${mins}:${pad(secs)}`;
}

export function sanitizeFilename(name: string, fallback = "media-download"): string {
  const cleaned = name
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[<>:"/\\|?*\x00-\x1F\x7F-\uFFFF]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
  return cleaned || fallback;
}

export function buildContentDisposition(
  title: string,
  ext: string,
  fallback = "socialsnap-media"
): string {
  const cleanExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase();
  const suffix = cleanExt ? `.${cleanExt}` : "";
  const asciiBase = sanitizeFilename(title, fallback);
  const utf8Base =
    title
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 100) || fallback;

  return `attachment; filename="${asciiBase}${suffix}"; filename*=UTF-8''${encodeURIComponent(
    `${utf8Base}${suffix}`
  )}`;
}
