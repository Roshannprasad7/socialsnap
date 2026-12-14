"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ClipboardPaste,
  Download,
  FileArchive,
  Film,
  Image as ImageIcon,
  Info,
  Loader2,
  Lock,
  Music,
  X,
} from "lucide-react";
import {
  HOME_THEME,
  PLATFORM_BY_ID,
  PLATFORMS,
  PlatformConfig,
} from "@/lib/platforms";
import { ApiResponse, ExtractionResult, MediaFormat, PlatformId } from "@/lib/types";

interface DownloaderWidgetProps {
  platform?: PlatformConfig;
  onUrlExtracted?: (url: string) => void;
}

function detectClientPlatform(rawUrl: string): PlatformId | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    for (const p of PLATFORMS) {
      if (
        p.hostnames.some((allowed) => {
          const cleanAllowed = allowed.toLowerCase().replace(/^www\./, "");
          return host === cleanAllowed || host.endsWith(`.${cleanAllowed}`);
        })
      ) {
        return p.id;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function DownloaderWidget({
  platform,
  onUrlExtracted,
}: DownloaderWidgetProps) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const detectedPlatformId = useMemo(() => detectClientPlatform(url), [url]);
  const detectedConfig = detectedPlatformId
    ? PLATFORM_BY_ID[detectedPlatformId]
    : null;

  const activeTheme =
    platform?.theme ?? detectedConfig?.theme ?? HOME_THEME;

  const resultTheme = result
    ? PLATFORM_BY_ID[result.platform].theme
    : activeTheme;

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text.trim());
        setError(null);
      }
    } catch {
      setError("Clipboard permission denied. Paste manually with Ctrl+V / Cmd+V.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError("Paste a media link first.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: trimmed,
          expectedPlatform: platform?.id,
        }),
      });

      const payload = (await res.json()) as ApiResponse<ExtractionResult>;
      if (!res.ok || !payload.success || !payload.data) {
        setError(payload.error || "Could not inspect this URL.");
        return;
      }

      setResult(payload.data);
      onUrlExtracted?.(trimmed);
    } catch {
      setError("Network error while contacting the extraction API.");
    } finally {
      setLoading(false);
    }
  }

  function buildDownloadHref(format: MediaFormat, extraction: ExtractionResult): string {
    if (format.token) {
      return `/api/download?token=${encodeURIComponent(format.token)}`;
    }
    const params = new URLSearchParams({
      url: extraction.originalUrl,
      formatId: format.id,
      mode: format.type,
      title: extraction.title,
    });
    return `/api/download?${params.toString()}`;
  }

  function handleFormatDownload(format: MediaFormat, extraction: ExtractionResult) {
    if (downloadingId === format.id) return;
    setDownloadingId(format.id);
    const href = buildDownloadHref(format, extraction);
    const link = document.createElement("a");
    link.href = href;
    link.download = "";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      setDownloadingId((current) => (current === format.id ? null : current));
    }, 4000);
  }

  const placeholder =
    platform?.placeholderUrl ||
    "Paste a YouTube, TikTok, Instagram, Twitter/X, Reddit, Pinterest, Threads, Dailymotion, or Mega link...";

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className={`relative rounded-2xl border border-stone-300/80 bg-white p-2 shadow-xl shadow-stone-900/5 transition-all dark:border-neutral-700 dark:bg-neutral-900 dark:shadow-black/50 ${activeTheme.inputFocus}`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex flex-1 items-center">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={placeholder}
              aria-label="Media URL"
              className="w-full rounded-xl bg-transparent py-3.5 pl-3.5 pr-24 text-sm text-stone-900 placeholder:text-stone-500 focus:outline-none dark:text-stone-100 dark:placeholder:text-stone-400 sm:pl-4 sm:text-base"
            />
            <div className="absolute right-1.5 flex items-center gap-1">
              {url ? (
                <button
                  type="button"
                  onClick={() => {
                    setUrl("");
                    setError(null);
                    setResult(null);
                  }}
                  aria-label="Clear URL"
                  className="rounded-lg p-1.5 text-stone-600 transition-colors hover:bg-stone-200 hover:text-stone-900 dark:text-stone-200 dark:hover:bg-neutral-700 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePaste}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-100 px-2.5 py-1.5 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-200 dark:border-neutral-600 dark:bg-neutral-800 dark:text-stone-100 dark:hover:bg-neutral-700"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  Paste
                </button>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${activeTheme.primaryButton}`}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-white" />
                <span>Fetching...</span>
              </>
            ) : (
              <>
                <span>Fetch Media</span>
                <ArrowRight className="h-4 w-4 text-white" />
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/80 px-3 pt-2 pb-1 text-xs text-stone-600 dark:border-neutral-800 dark:text-stone-300">
          <div className="flex items-center gap-2">
            {detectedConfig ? (
              <>
                <span>Detected platform:</span>
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 font-semibold ${detectedConfig.badgeColor}`}
                >
                  {detectedConfig.name}
                </span>
              </>
            ) : (
              <span>Supports 9 platforms with instant link auto-detection</span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500 dark:text-stone-300">
            <Lock className="h-3 w-3" />
            AES-256-GCM Encrypted Tokens
          </span>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-300" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl shadow-stone-900/5 dark:border-neutral-700 dark:bg-neutral-900 dark:shadow-black/50">
          <div className="flex flex-col gap-5 p-4 sm:flex-row sm:items-start sm:p-5">
            <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100 dark:border-neutral-700 dark:bg-neutral-950 sm:h-32 sm:w-52">
              {result.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.thumbnail}
                  alt={result.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-stone-500 dark:text-stone-300">
                  {result.platform === "mega" ? (
                    <FileArchive className="h-10 w-10" />
                  ) : result.platform === "pinterest" ? (
                    <ImageIcon className="h-10 w-10" />
                  ) : (
                    <Film className="h-10 w-10" />
                  )}
                </div>
              )}
              {result.duration && (
                <span className="absolute right-2 bottom-2 rounded-md bg-black/85 px-2 py-0.5 font-mono text-xs text-white">
                  {result.duration}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
                    PLATFORM_BY_ID[result.platform].badgeColor
                  }`}
                >
                  {PLATFORM_BY_ID[result.platform].name}
                </span>
                {result.author && (
                  <span className="truncate text-xs text-stone-600 dark:text-stone-300">
                    {result.author}
                  </span>
                )}
              </div>

              <h2 className="line-clamp-2 text-lg font-semibold text-stone-900 dark:text-white">
                {result.title}
              </h2>

              {result.notice && (
                <div
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
                    result.requiresSetup
                      ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-100"
                      : resultTheme.infoBanner
                  }`}
                >
                  <Info
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      result.requiresSetup
                        ? "text-amber-600 dark:text-amber-300"
                        : resultTheme.infoIcon
                    }`}
                  />
                  <p>{result.notice}</p>
                </div>
              )}
            </div>
          </div>

          {result.formats.length > 0 && (
            <div className="border-t border-stone-200 bg-stone-50/70 p-4 dark:border-neutral-800 dark:bg-neutral-950/70 sm:p-5">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                Available Downloads
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {result.formats.map((format) => {
                  const Icon =
                    format.type === "audio"
                      ? Music
                      : format.type === "image"
                        ? ImageIcon
                        : format.type === "file"
                          ? FileArchive
                          : Film;
                  const isBusy = downloadingId === format.id;

                  return (
                    <button
                      key={format.id}
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleFormatDownload(format, result)}
                      className={`flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-left transition-all hover:bg-stone-50 disabled:cursor-wait disabled:opacity-75 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:bg-neutral-800 ${resultTheme.cardHover}`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${resultTheme.iconBg}`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-stone-900 dark:text-white">
                            {format.label}
                          </div>
                          <div className="truncate text-xs text-stone-600 dark:text-stone-300">
                            {format.quality}
                            {format.fileSize ? ` • ${format.fileSize}` : ""}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${resultTheme.savePill}`}
                      >
                        {isBusy ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Starting</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-3.5 w-3.5" />
                            <span>Save</span>
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
