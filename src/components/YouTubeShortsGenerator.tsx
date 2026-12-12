"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Captions,
  CheckCircle2,
  Clock,
  Crop,
  Download,
  Flame,
  Loader2,
  MessageSquareQuote,
  Play,
  Scissors,
  Smartphone,
  Sparkles,
  Tv,
  X,
} from "lucide-react";
import {
  ApiResponse,
  ShortClipCandidate,
  ShortsGenerationResult,
} from "@/lib/types";

interface YouTubeShortsGeneratorProps {
  syncedUrl?: string;
}

type ClipFormatMode = "blurfit" | "vertical" | "original";

interface CachedClip {
  objectUrl: string;
  filename: string;
}

function formatSeconds(sec: number): string {
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(s)}` : `${mins}:${pad(s)}`;
}

export function YouTubeShortsGenerator({
  syncedUrl,
}: YouTubeShortsGeneratorProps) {
  const [url, setUrl] = useState(syncedUrl || "");
  const [clipLength, setClipLength] = useState<30 | 45 | 58>(45);
  const [burnCaptions, setBurnCaptions] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ShortsGenerationResult | null>(null);
  const [busyToken, setBusyToken] = useState<string | null>(null);
  const [readyKeys, setReadyKeys] = useState<Record<string, boolean>>({});
  const [prewarmingId, setPrewarmingId] = useState<string | null>(null);

  const [previewClip, setPreviewClip] = useState<ShortClipCandidate | null>(
    null
  );
  const [previewMode, setPreviewMode] = useState<ClipFormatMode>("blurfit");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);

  const clipCacheRef = useRef<Map<string, CachedClip>>(new Map());
  const inflightRef = useRef<Map<string, Promise<CachedClip>>>(new Map());

  useEffect(() => {
    if (syncedUrl) {
      setUrl(syncedUrl);
    }
  }, [syncedUrl]);

  useEffect(() => {
    const cache = clipCacheRef.current;
    return () => {
      cache.forEach((entry) => URL.revokeObjectURL(entry.objectUrl));
      cache.clear();
    };
  }, []);

  function clearClipCache() {
    clipCacheRef.current.forEach((entry) => URL.revokeObjectURL(entry.objectUrl));
    clipCacheRef.current.clear();
    inflightRef.current.clear();
    setReadyKeys({});
    setPrewarmingId(null);
  }

  function getTokenForMode(
    clip: ShortClipCandidate,
    mode: ClipFormatMode
  ): string {
    if (mode === "blurfit") return clip.blurfitToken;
    if (mode === "vertical") return clip.verticalToken;
    return clip.originalToken;
  }

  function buildCacheKey(token: string, withCaptions: boolean): string {
    return `${token}:cap=${withCaptions ? 1 : 0}`;
  }

  async function fetchOrGetCachedClip(
    token: string,
    fallbackTitle: string,
    withCaptions: boolean
  ): Promise<CachedClip> {
    const cacheKey = buildCacheKey(token, withCaptions);
    const cached = clipCacheRef.current.get(cacheKey);
    if (cached) return cached;

    const existingInflight = inflightRef.current.get(cacheKey);
    if (existingInflight) return existingInflight;

    const promise = (async () => {
      try {
        const href = `/api/youtube/shorts/download?token=${encodeURIComponent(
          token
        )}${withCaptions ? "&captions=1" : ""}`;
        const res = await fetch(href);
        if (!res.ok) {
          let message = `Failed to render Short clip (status ${res.status}).`;
          try {
            const errJson = (await res.json()) as { error?: string };
            if (errJson.error) message = errJson.error;
          } catch {
            // ignore non-JSON body
          }
          throw new Error(message);
        }

        const blob = await res.blob();
        const disposition = res.headers.get("content-disposition") || "";
        const filenameMatch = disposition.match(/filename="([^"]+)"/i);
        const filename = filenameMatch?.[1] || `${fallbackTitle}.mp4`;
        const objectUrl = URL.createObjectURL(blob);

        const entry = { objectUrl, filename };
        clipCacheRef.current.set(cacheKey, entry);
        setReadyKeys((prev) => ({ ...prev, [cacheKey]: true }));
        return entry;
      } finally {
        inflightRef.current.delete(cacheKey);
      }
    })();

    inflightRef.current.set(cacheKey, promise);
    return promise;
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError("Paste a YouTube video link above first.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setPreviewClip(null);
    setPreviewSrc(null);
    clearClipCache();

    try {
      const res = await fetch("/api/youtube/shorts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed, clipLength }),
      });

      const payload = (await res.json()) as ApiResponse<ShortsGenerationResult>;
      if (!res.ok || !payload.success || !payload.data) {
        setError(payload.error || "Could not analyze video for Shorts.");
        return;
      }

      setResult(payload.data);

      // Silently pre-render the top #1 ranked Short clip in the background for instant Preview/Download
      const topClip = payload.data.clips[0];
      if (topClip) {
        const useCaps = Boolean(topClip.hasCaptions) && burnCaptions;
        setPrewarmingId(topClip.id);
        fetchOrGetCachedClip(
          topClip.blurfitToken,
          `${topClip.title}-9x16-pro`,
          useCaps
        )
          .catch(() => {})
          .finally(() => {
            setPrewarmingId((curr) => (curr === topClip.id ? null : curr));
          });
      }
    } catch {
      setError("Network error while analyzing video highlights.");
    } finally {
      setLoading(false);
    }
  }

  async function triggerClipDownload(
    token: string,
    fallbackTitle: string,
    allowCaptions: boolean
  ) {
    setBusyToken(token);
    setError(null);

    try {
      const entry = await fetchOrGetCachedClip(
        token,
        fallbackTitle,
        allowCaptions && burnCaptions
      );
      const link = document.createElement("a");
      link.href = entry.objectUrl;
      link.download = entry.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error while rendering Short clip."
      );
    } finally {
      setBusyToken((curr) => (curr === token ? null : curr));
    }
  }

  async function loadPreviewVideo(
    clip: ShortClipCandidate,
    mode: ClipFormatMode,
    captionsOverride?: boolean
  ) {
    setPreviewClip(clip);
    setPreviewMode(mode);
    setPreviewError(null);

    const useCaps =
      mode !== "original" &&
      Boolean(clip.hasCaptions) &&
      (captionsOverride ?? burnCaptions);
    const token = getTokenForMode(clip, mode);
    const cacheKey = buildCacheKey(token, useCaps);
    const cached = clipCacheRef.current.get(cacheKey);
    if (cached) {
      setPreviewSrc(cached.objectUrl);
      setPreviewLoading(false);
      return;
    }

    setPreviewSrc(null);
    setPreviewLoading(true);
    try {
      const entry = await fetchOrGetCachedClip(
        token,
        `${clip.title}-${mode}`,
        useCaps
      );
      setPreviewSrc(entry.objectUrl);
    } catch (err: unknown) {
      setPreviewError(
        err instanceof Error ? err.message : "Could not render clip preview."
      );
    } finally {
      setPreviewLoading(false);
    }
  }

  return (
    <section
      id="shorts-generator"
      className="rounded-2xl border border-red-200/80 bg-white p-5 shadow-lg shadow-red-900/5 dark:border-red-900/50 dark:bg-neutral-900/90 dark:shadow-black/30 sm:p-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 dark:border-red-500/40 dark:bg-red-500/20 dark:text-red-200">
            <Scissors className="h-3.5 w-3.5" />
            Pro AI-Style Shorts Curation
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-stone-900 dark:text-white sm:text-2xl">
            Cut Real Vertical Shorts from This Video
          </h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
            Analyzes transcript hooks, pacing, and replay retention in ~1s and pre-renders Clip #1 in the background for faster preview & download.
          </p>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a YouTube video URL to extract viral Shorts..."
            aria-label="YouTube URL for Shorts generator"
            className="w-full flex-1 rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-900 placeholder:text-stone-500 focus:border-red-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-red-500/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-stone-400 dark:focus:border-red-500"
          />

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-stone-200 bg-stone-100 p-1 dark:border-neutral-700 dark:bg-neutral-950">
              {([30, 45, 58] as const).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => setClipLength(len)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    clipLength === len
                      ? "bg-red-600 text-white shadow-sm"
                      : "text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white"
                  }`}
                >
                  {len}s
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-600/25 transition-all hover:from-red-500 hover:to-rose-500 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-white" />
                  Find Best Shorts
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-300" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs dark:border-neutral-800 dark:bg-neutral-950 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <div className="font-semibold text-stone-900 dark:text-stone-100">
                {result.title}
              </div>
              <div className="inline-flex items-center gap-1.5 font-medium text-red-700 dark:text-red-300">
                <Flame className="h-3.5 w-3.5" />
                {result.strategy}
              </div>
            </div>

            {result.hasTranscript && (
              <button
                type="button"
                onClick={() => setBurnCaptions((prev) => !prev)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  burnCaptions
                    ? "border-red-500 bg-red-600 text-white"
                    : "border-stone-300 bg-white text-stone-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-stone-200"
                }`}
              >
                <Captions className="h-3.5 w-3.5" />
                Burn Captions: {burnCaptions ? "ON" : "OFF"}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {result.clips.map((clip) => {
              const busyBlurfit = busyToken === clip.blurfitToken;
              const busyVertical = busyToken === clip.verticalToken;
              const busyOriginal = busyToken === clip.originalToken;
              const blurKey = buildCacheKey(
                clip.blurfitToken,
                Boolean(clip.hasCaptions) && burnCaptions
              );
              const isClipReady = Boolean(readyKeys[blurKey]);
              const isPrewarming = prewarmingId === clip.id && !isClipReady;

              return (
                <div
                  key={clip.id}
                  className="flex flex-col justify-between rounded-xl border border-stone-200 bg-stone-50/70 p-4 transition-colors hover:border-red-400 dark:border-neutral-800 dark:bg-neutral-950/80 dark:hover:border-red-500/70"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2.5 py-1 text-xs font-bold text-red-800 dark:bg-red-500/25 dark:text-red-200">
                          <Flame className="h-3.5 w-3.5" />
                          {clip.score}% Virality
                        </span>
                        {isClipReady && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-1 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            Instant Ready
                          </span>
                        )}
                        {isPrewarming && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-[11px] font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            Pre-rendering...
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-stone-600 dark:text-stone-300">
                        <Clock className="h-3.5 w-3.5" />
                        {formatSeconds(clip.startTime)} →{" "}
                        {formatSeconds(clip.endTime)} ({clip.durationSeconds}s)
                      </span>
                    </div>

                    <h3 className="mt-3 text-sm font-bold text-stone-900 dark:text-white">
                      {clip.title}
                    </h3>
                    <p className="mt-1 text-xs text-stone-600 dark:text-stone-300">
                      {clip.reason}
                    </p>

                    {clip.hookQuote && (
                      <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-stone-200/80 bg-white px-2.5 py-2 text-xs italic text-stone-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-stone-300">
                        <MessageSquareQuote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600 dark:text-red-400" />
                        <span>&ldquo;{clip.hookQuote}&rdquo;</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => loadPreviewVideo(clip, "blurfit")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100 dark:border-red-500/40 dark:bg-red-500/20 dark:text-red-200 dark:hover:bg-red-500/30"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Preview MP4
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        triggerClipDownload(
                          clip.blurfitToken,
                          `${clip.title}-9x16-pro`,
                          Boolean(clip.hasCaptions)
                        )
                      }
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-red-500"
                    >
                      {busyBlurfit ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-white" />
                          Cutting...
                        </>
                      ) : (
                        <>
                          <Smartphone className="h-3.5 w-3.5 text-white" />
                          9:16 Pro
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        triggerClipDownload(
                          clip.verticalToken,
                          `${clip.title}-9x16-crop`,
                          Boolean(clip.hasCaptions)
                        )
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-stone-100 dark:hover:bg-neutral-800"
                    >
                      {busyVertical ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Crop className="h-3.5 w-3.5" />
                      )}
                      9:16 Crop
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        triggerClipDownload(
                          clip.originalToken,
                          clip.title,
                          false
                        )
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-stone-100 dark:hover:bg-neutral-800"
                    >
                      {busyOriginal ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Tv className="h-3.5 w-3.5" />
                      )}
                      16:9
                      <Download className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Real Cut-MP4 Shorts Preview Modal (Zero YouTube UI) */}
      {previewClip && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewClip.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-900">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3 dark:border-neutral-800">
              <div className="min-w-0 pr-3">
                <h3 className="truncate text-sm font-bold text-stone-900 dark:text-white">
                  {previewClip.title}
                </h3>
                <p className="font-mono text-xs text-stone-500 dark:text-stone-400">
                  {formatSeconds(previewClip.startTime)} →{" "}
                  {formatSeconds(previewClip.endTime)} (
                  {previewClip.durationSeconds}s)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewClip(null)}
                aria-label="Close preview"
                className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-neutral-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50 px-4 py-2.5 dark:border-neutral-800 dark:bg-neutral-950">
              <div className="inline-flex flex-wrap rounded-lg border border-stone-200 bg-white p-0.5 dark:border-neutral-700 dark:bg-neutral-900">
                <button
                  type="button"
                  onClick={() => loadPreviewVideo(previewClip, "blurfit")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    previewMode === "blurfit"
                      ? "bg-red-600 text-white"
                      : "text-stone-700 dark:text-stone-200"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  9:16 Pro (Blur Fit)
                </button>
                <button
                  type="button"
                  onClick={() => loadPreviewVideo(previewClip, "vertical")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    previewMode === "vertical"
                      ? "bg-red-600 text-white"
                      : "text-stone-700 dark:text-stone-200"
                  }`}
                >
                  <Crop className="h-3.5 w-3.5" />
                  9:16 Full Crop
                </button>
                <button
                  type="button"
                  onClick={() => loadPreviewVideo(previewClip, "original")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    previewMode === "original"
                      ? "bg-red-600 text-white"
                      : "text-stone-700 dark:text-stone-200"
                  }`}
                >
                  <Tv className="h-3.5 w-3.5" />
                  16:9 Original
                </button>
              </div>
            </div>

            <div className="flex min-h-[300px] items-center justify-center bg-neutral-950 p-4">
              {previewLoading ? (
                <div className="flex flex-col items-center gap-3 text-center text-stone-200">
                  <Loader2 className="h-8 w-8 animate-spin text-red-500" />
                  <p className="text-sm font-medium">
                    Cutting real MP4 clip with FFmpeg...
                  </p>
                  <p className="text-xs text-stone-400">
                    Cached after render so downloading next is instant.
                  </p>
                </div>
              ) : previewError ? (
                <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-3 text-xs text-red-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                  <span>{previewError}</span>
                </div>
              ) : previewSrc ? (
                <video
                  key={previewSrc}
                  src={previewSrc}
                  controls
                  autoPlay
                  playsInline
                  className={
                    previewMode === "original"
                      ? "aspect-video w-full rounded-xl bg-black"
                      : "aspect-[9/16] max-h-[58vh] rounded-2xl border border-neutral-700 bg-black shadow-2xl"
                  }
                />
              ) : null}
            </div>

            <div className="flex flex-col gap-2 border-t border-stone-200 p-4 dark:border-neutral-800 sm:flex-row">
              <button
                type="button"
                onClick={() =>
                  triggerClipDownload(
                    getTokenForMode(previewClip, previewMode),
                    `${previewClip.title}-${previewMode}`,
                    previewMode !== "original" &&
                      Boolean(previewClip.hasCaptions)
                  )
                }
                disabled={previewLoading}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60"
              >
                <Download className="h-4 w-4 text-white" />
                Save This Rendered MP4
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
