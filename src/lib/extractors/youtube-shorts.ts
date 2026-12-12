import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { encryptTokenPayload } from "@/lib/crypto-vault";
import {
  CaptionSegment,
  ShortClipCandidate,
  ShortsGenerationResult,
} from "@/lib/types";
import { prewarmYouTubeStreamUrls } from "./stream-cache";
import { getYtDlpBinary, getYtDlpRuntimeArgs } from "./ytdlp";

const execFileAsync = promisify(execFile);

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

interface HeatmapBucket {
  start_time: number;
  end_time: number;
  value: number;
}

interface ChapterItem {
  start_time: number;
  end_time: number;
  title?: string;
}

interface YtDlpShortsJson {
  id?: string;
  title?: string;
  uploader?: string;
  channel?: string;
  thumbnail?: string;
  duration?: number;
  heatmap?: HeatmapBucket[];
  chapters?: ChapterItem[];
}

interface YouTubeMetadata {
  videoId: string;
  title: string;
  author?: string;
  thumbnail?: string;
  duration: number;
  heatmap: HeatmapBucket[];
  chapters: ChapterItem[];
  transcript: CaptionSegment[];
}

export function extractYouTubeVideoId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id || null;
    }
    if (parsed.searchParams.get("v")) {
      return parsed.searchParams.get("v");
    }
    const pathMatch = parsed.pathname.match(
      /^\/(?:shorts|live|embed|v)\/([A-Za-z0-9_-]{6,})/
    );
    return pathMatch?.[1] || null;
  } catch {
    return null;
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function extractBalancedJson(source: string, marker: string): string | null {
  const idx = source.indexOf(marker);
  if (idx === -1) return null;
  const start = source.indexOf("{", idx + marker.length);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === "{") depth += 1;
      else if (ch === "}") {
        depth -= 1;
        if (depth === 0) {
          return source.slice(start, i + 1);
        }
      }
    }
  }
  return null;
}

async function fetchTranscriptSegments(
  baseUrl: string
): Promise<CaptionSegment[]> {
  try {
    // Try JSON3 first, fall back to XML timedtext
    const jsonUrl = baseUrl.includes("fmt=")
      ? baseUrl
      : `${baseUrl}&fmt=json3`;
    const res = await fetch(jsonUrl, {
      headers: {
        "User-Agent": USER_AGENT,
        Referer: "https://www.youtube.com/",
      },
      signal: AbortSignal.timeout(3500),
    });

    if (!res.ok) return [];
    const text = await res.text();
    if (!text) return [];

    if (text.trim().startsWith("{")) {
      const data = JSON.parse(text) as {
        events?: Array<{
          tStartMs?: number;
          dDurationMs?: number;
          segs?: Array<{ utf8?: string }>;
        }>;
      };
      const segments: CaptionSegment[] = [];
      for (const ev of data.events || []) {
        const line = decodeHtmlEntities(
          (ev.segs || []).map((s) => s.utf8 || "").join("")
        );
        if (!line || typeof ev.tStartMs !== "number") continue;
        const start = ev.tStartMs / 1000;
        const dur = (ev.dDurationMs || 2500) / 1000;
        segments.push({ start, end: start + dur, text: line });
      }
      return segments;
    }

    // Parse XML <text start="1.23" dur="2.34">...</text>
    const segments: CaptionSegment[] = [];
    const xmlRegex =
      /<text\s+start="([0-9.]+)"(?:\s+dur="([0-9.]+)")?[^>]*>([\s\S]*?)<\/text>/g;
    let m: RegExpExecArray | null;
    while ((m = xmlRegex.exec(text)) !== null) {
      const start = Number(m[1]);
      const dur = Number(m[2] || 2.5);
      const line = decodeHtmlEntities(m[3].replace(/<[^>]+>/g, ""));
      if (line && Number.isFinite(start)) {
        segments.push({ start, end: start + dur, text: line });
      }
    }
    return segments;
  } catch {
    return [];
  }
}

async function fetchYouTubeMetadataFast(
  videoId: string
): Promise<YouTubeMetadata | null> {
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: {
        "User-Agent": USER_AGENT,
        "Accept-Language": "en-US,en;q=0.9",
      },
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return null;
    const html = await res.text();

    const playerJsonText = extractBalancedJson(
      html,
      "var ytInitialPlayerResponse ="
    );
    if (!playerJsonText) return null;

    const player = JSON.parse(playerJsonText) as {
      videoDetails?: {
        videoId?: string;
        title?: string;
        author?: string;
        lengthSeconds?: string;
        thumbnail?: { thumbnails?: Array<{ url?: string }> };
      };
      captions?: {
        playerCaptionsTracklistRenderer?: {
          captionTracks?: Array<{
            baseUrl?: string;
            languageCode?: string;
            kind?: string;
          }>;
        };
      };
    };

    const details = player.videoDetails;
    const duration = Number(details?.lengthSeconds || 0);
    if (!details || !Number.isFinite(duration) || duration < 10) {
      return null;
    }

    const tracks =
      player.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
    const preferredTrack =
      tracks.find((t) => t.languageCode?.startsWith("en") && t.kind !== "asr") ||
      tracks.find((t) => t.languageCode?.startsWith("en")) ||
      tracks[0];

    const transcriptPromise = preferredTrack?.baseUrl
      ? fetchTranscriptSegments(preferredTrack.baseUrl)
      : Promise.resolve([]);

    const heatmap: HeatmapBucket[] = [];
    const heatRegex =
      /"heatMarkerRenderer"\s*:\s*\{[^}]*"timeRangeStartMillis"\s*:\s*(\d+)[^}]*"markerDurationMillis"\s*:\s*(\d+)[^}]*"heatMarkerIntensityScoreNormalized"\s*:\s*([0-9.]+)/g;
    let heatMatch: RegExpExecArray | null;
    while ((heatMatch = heatRegex.exec(html)) !== null) {
      const startSec = Number(heatMatch[1]) / 1000;
      const durSec = Number(heatMatch[2]) / 1000;
      const val = Number(heatMatch[3]);
      if (Number.isFinite(startSec) && Number.isFinite(val)) {
        heatmap.push({
          start_time: startSec,
          end_time: startSec + durSec,
          value: val,
        });
      }
    }

    const chapters: ChapterItem[] = [];
    const chapterRegex =
      /"chapterRenderer"\s*:\s*\{\s*"title"\s*:\s*\{\s*"simpleText"\s*:\s*"([^"]+)"\s*\}\s*,\s*"timeRangeStartMillis"\s*:\s*(\d+)/g;
    let chMatch: RegExpExecArray | null;
    const rawChapters: Array<{ title: string; start: number }> = [];
    while ((chMatch = chapterRegex.exec(html)) !== null) {
      rawChapters.push({
        title: chMatch[1],
        start: Number(chMatch[2]) / 1000,
      });
    }
    for (let i = 0; i < rawChapters.length; i += 1) {
      const curr = rawChapters[i];
      const nextStart =
        i + 1 < rawChapters.length ? rawChapters[i + 1].start : duration;
      if (nextStart > curr.start) {
        chapters.push({
          title: curr.title,
          start_time: curr.start,
          end_time: nextStart,
        });
      }
    }

    const thumbs = details.thumbnail?.thumbnails || [];
    const thumbnail = thumbs[thumbs.length - 1]?.url;
    const transcript = await transcriptPromise;

    return {
      videoId: details.videoId || videoId,
      title: details.title || "YouTube Video",
      author: details.author,
      thumbnail,
      duration: Math.floor(duration),
      heatmap,
      chapters,
      transcript,
    };
  } catch {
    return null;
  }
}

async function fetchYouTubeMetadataViaYtDlp(
  url: string,
  fallbackId: string
): Promise<YouTubeMetadata> {
  const binary = getYtDlpBinary();
  let stdout = "";
  try {
    const res = await execFileAsync(
      binary,
      [
        ...getYtDlpRuntimeArgs(),
        "--dump-single-json",
        "--no-warnings",
        "--no-playlist",
        "--skip-download",
        "--ignore-no-formats-error",
        "--geo-bypass",
        "--extractor-args",
        "youtube:skip=dash,hls",
        "--socket-timeout",
        "12",
        url,
      ],
      { timeout: 25000, maxBuffer: 12 * 1024 * 1024 }
    );
    stdout = res.stdout;
  } catch (err: unknown) {
    const detail = (err as { stderr?: string }).stderr
      ?.split("\n")
      .find((l) => l.includes("ERROR:"));
    throw new Error(
      detail
        ? detail.replace(/^ERROR:\s*/, "")
        : "Unable to analyze YouTube video for Shorts generation."
    );
  }

  const parsed = JSON.parse(stdout) as YtDlpShortsJson;
  const duration = Math.floor(parsed.duration || 0);
  if (duration < 10) {
    throw new Error("Video is too short to extract Shorts clips.");
  }

  return {
    videoId: parsed.id || fallbackId,
    title: parsed.title || "YouTube Video",
    author: parsed.uploader || parsed.channel,
    thumbnail: parsed.thumbnail,
    duration,
    heatmap: parsed.heatmap || [],
    chapters: parsed.chapters || [],
    transcript: [],
  };
}

function clampWindow(
  center: number,
  targetLength: number,
  totalDuration: number
): { start: number; end: number } {
  const effectiveLen = Math.min(targetLength, totalDuration);
  let start = Math.max(0, Math.round(center - effectiveLen * 0.35));
  let end = Math.round(start + effectiveLen);
  if (end > totalDuration) {
    end = Math.floor(totalDuration);
    start = Math.max(0, end - effectiveLen);
  }
  return { start, end };
}

function overlapsExisting(
  candidate: { start: number; end: number },
  accepted: Array<{ start: number; end: number }>,
  minGap = 6
): boolean {
  return accepted.some(
    (item) =>
      candidate.start < item.end + minGap && candidate.end + minGap > item.start
  );
}

const HOOK_KEYWORDS_RE =
  /\b(why|how|secret|never|stop|mistake|truth|best|actually|reason|here's|here is|biggest|always|remember|don't|do not|watch this|listen)\b/i;

function scoreTranscriptWindow(
  transcript: CaptionSegment[],
  start: number,
  end: number
): { hookScore: number; flowScore: number; hookQuote?: string } {
  if (transcript.length === 0) {
    return { hookScore: 0.5, flowScore: 0.5 };
  }

  const cues = transcript.filter((c) => c.end > start && c.start < end);
  if (cues.length === 0) {
    return { hookScore: 0.2, flowScore: 0.2 };
  }

  const openingText = cues
    .slice(0, 2)
    .map((c) => c.text)
    .join(" ")
    .trim();
  const hasQuestion = openingText.includes("?");
  const hasHookKeyword = HOOK_KEYWORDS_RE.test(openingText);
  const hasNumber = /\b\d+\b/.test(openingText);

  const hookScore = Math.min(
    1,
    0.45 +
      (hasQuestion ? 0.25 : 0) +
      (hasHookKeyword ? 0.25 : 0) +
      (hasNumber ? 0.1 : 0)
  );

  const totalWords = cues
    .map((c) => c.text.split(/\s+/).filter(Boolean).length)
    .reduce((a, b) => a + b, 0);
  const durationMin = Math.max(0.2, (end - start) / 60);
  const wpm = totalWords / durationMin;

  // Ideal spoken pacing for Shorts is ~120-200 WPM
  const flowScore =
    wpm >= 110 && wpm <= 220
      ? 0.95
      : wpm >= 70
        ? 0.72
        : 0.4;

  const hookQuote =
    openingText.length > 90
      ? `${openingText.slice(0, 87).trim()}...`
      : openingText;

  return { hookScore, flowScore, hookQuote };
}

function snapWindowToSentenceBoundaries(
  start: number,
  end: number,
  transcript: CaptionSegment[],
  totalDuration: number
): { start: number; end: number } {
  if (transcript.length === 0) return { start, end };

  // Find cue closest to start within +-4s
  let snappedStart = start;
  let bestStartDist = 4.5;
  for (const cue of transcript) {
    const dist = Math.abs(cue.start - start);
    if (dist < bestStartDist) {
      bestStartDist = dist;
      snappedStart = Math.max(0, Math.floor(cue.start));
    }
  }

  // Find cue ending closest to end within +-4s (prefer punctuation endings)
  let snappedEnd = end;
  let bestEndScore = 999;
  for (const cue of transcript) {
    const dist = Math.abs(cue.end - end);
    if (dist <= 4.5) {
      const endsSentence = /[.!?]$/.test(cue.text.trim());
      const penalty = endsSentence ? dist * 0.5 : dist;
      if (penalty < bestEndScore && cue.end - snappedStart >= 15) {
        bestEndScore = penalty;
        snappedEnd = Math.min(totalDuration, Math.ceil(cue.end));
      }
    }
  }

  if (snappedEnd - snappedStart > 60) {
    snappedEnd = Math.min(totalDuration, snappedStart + 58);
  }
  return { start: snappedStart, end: snappedEnd };
}

function extractRelativeCaptions(
  transcript: CaptionSegment[],
  start: number,
  end: number
): CaptionSegment[] {
  return transcript
    .filter((c) => c.end > start && c.start < end)
    .slice(0, 35)
    .map((c) => ({
      start: Math.max(0, Number((c.start - start).toFixed(2))),
      end: Math.min(end - start, Number((c.end - start).toFixed(2))),
      text: c.text.slice(0, 80),
    }));
}

function rankHeatmapWindows(
  heatmap: HeatmapBucket[],
  clipLength: number,
  totalDuration: number
): Array<{ start: number; end: number; avgIntensity: number }> {
  const step = Math.max(3, Math.floor(clipLength / 8));
  const candidates: Array<{ start: number; end: number; avgIntensity: number }> = [];

  for (let start = 0; start + clipLength <= totalDuration; start += step) {
    const end = start + clipLength;
    let weightedSum = 0;
    let covered = 0;

    for (const bucket of heatmap) {
      const overlapStart = Math.max(start, bucket.start_time);
      const overlapEnd = Math.min(end, bucket.end_time);
      if (overlapEnd > overlapStart) {
        const w = overlapEnd - overlapStart;
        weightedSum += w * bucket.value;
        covered += w;
      }
    }

    if (covered > 0) {
      candidates.push({
        start,
        end,
        avgIntensity: weightedSum / covered,
      });
    }
  }

  return candidates.sort((a, b) => b.avgIntensity - a.avgIntensity);
}

function scoreChapterTitle(title: string): number {
  const lower = title.toLowerCase();
  if (/\b(intro|outro|sponsor|ad|credits|subscribe|recap)\b/.test(lower)) {
    return 0.2;
  }
  if (
    /\b(best|top|secret|how to|tip|demo|result|reveal|climax|highlight|mistake|trick|insane|key|why)\b/.test(
      lower
    )
  ) {
    return 1.0;
  }
  return 0.7;
}

function buildClipTokens(
  url: string,
  videoTitle: string,
  clipIndex: number,
  start: number,
  end: number,
  captions: CaptionSegment[]
) {
  const baseTitle = `${videoTitle} - Short ${clipIndex + 1}`;
  const blurfitToken = encryptTokenPayload({
    url,
    platform: "youtube",
    formatId: "short-blurfit",
    mode: "video",
    title: `${baseTitle} (9x16 Pro)`,
    ext: "mp4",
    start,
    end,
    crop: "blurfit",
    captions: captions.length > 0 ? captions : undefined,
  });
  const verticalToken = encryptTokenPayload({
    url,
    platform: "youtube",
    formatId: "short-vertical",
    mode: "video",
    title: `${baseTitle} (9x16 Crop)`,
    ext: "mp4",
    start,
    end,
    crop: "vertical",
    captions: captions.length > 0 ? captions : undefined,
  });
  const originalToken = encryptTokenPayload({
    url,
    platform: "youtube",
    formatId: "short-original",
    mode: "video",
    title: baseTitle,
    ext: "mp4",
    start,
    end,
    crop: "original",
  });
  return { blurfitToken, verticalToken, originalToken };
}

export async function generateYouTubeShortCandidates(
  url: string,
  clipLength = 45
): Promise<ShortsGenerationResult> {
  const safeLength = Math.min(58, Math.max(15, Math.round(clipLength)));
  const extractedId = extractYouTubeVideoId(url);

  const meta =
    (extractedId ? await fetchYouTubeMetadataFast(extractedId) : null) ||
    (await fetchYouTubeMetadataViaYtDlp(url, extractedId || ""));

  // Start pre-warming yt-dlp stream URLs in the background immediately!
  prewarmYouTubeStreamUrls(url);

  const totalDuration = meta.duration;
  const videoTitle = meta.title;
  const transcript = meta.transcript;
  const chosenRanges: Array<{
    start: number;
    end: number;
    score: number;
    reason: string;
    label?: string;
    hookQuote?: string;
  }> = [];

  let strategy =
    transcript.length > 0
      ? "OpusClip-Style Transcript Hook & Sentence Curation"
      : "Structural Hook & Climax Detection";

  // Strategy 1: Sliding-Window Audience Retention Integral + Transcript Hook Boost
  const heatmap = meta.heatmap.filter(
    (b) => typeof b.value === "number" && b.end_time > b.start_time
  );
  if (heatmap.length >= 5) {
    strategy =
      transcript.length > 0
        ? "Retention Heatmap + Transcript Hook & Pacing Score"
        : "Audience Retention Sliding-Window Integral";
    const rankedWindows = rankHeatmapWindows(heatmap, safeLength, totalDuration);
    for (const win of rankedWindows) {
      if (chosenRanges.length >= 4) break;
      const snapped = snapWindowToSentenceBoundaries(
        win.start,
        win.end,
        transcript,
        totalDuration
      );
      if (!overlapsExisting(snapped, chosenRanges)) {
        const { hookScore, flowScore, hookQuote } = scoreTranscriptWindow(
          transcript,
          snapped.start,
          snapped.end
        );
        const combined =
          win.avgIntensity * 0.6 + hookScore * 0.25 + flowScore * 0.15;
        const pct = Math.min(99, Math.max(70, Math.round(64 + combined * 35)));
        chosenRanges.push({
          start: snapped.start,
          end: snapped.end,
          score: pct,
          reason: `Sustained Replay Peak (${Math.round(
            win.avgIntensity * 100
          )}% retention)`,
          hookQuote,
        });
      }
    }
  }

  // Strategy 2: Semantic Chapter Highlight Scoring + Transcript Hooks
  const chapters = meta.chapters.filter(
    (c) => c.end_time - c.start_time >= 12
  );
  if (chosenRanges.length < 4 && chapters.length > 0) {
    if (heatmap.length < 5) {
      strategy =
        transcript.length > 0
          ? "Chapter Semantics + Transcript Hook Scoring"
          : "Semantic Chapter Highlight Scoring";
    }
    const rankedChapters = [...chapters].sort(
      (a, b) =>
        scoreChapterTitle(b.title || "") - scoreChapterTitle(a.title || "")
    );

    for (const ch of rankedChapters) {
      if (chosenRanges.length >= 4) break;
      const rawStart = Math.max(0, Math.floor(ch.start_time));
      const rawEnd = Math.min(totalDuration, rawStart + safeLength);
      const snapped = snapWindowToSentenceBoundaries(
        rawStart,
        rawEnd,
        transcript,
        totalDuration
      );
      if (
        snapped.end - snapped.start >= 12 &&
        !overlapsExisting(snapped, chosenRanges)
      ) {
        const { hookScore, flowScore, hookQuote } = scoreTranscriptWindow(
          transcript,
          snapped.start,
          snapped.end
        );
        const chScore = scoreChapterTitle(ch.title || "");
        const combined = chScore * 0.55 + hookScore * 0.25 + flowScore * 0.2;
        chosenRanges.push({
          start: snapped.start,
          end: snapped.end,
          score: Math.min(97, Math.max(72, Math.round(64 + combined * 33))),
          reason: ch.title
            ? `Chapter Highlight: ${ch.title}`
            : "Key Chapter Segment",
          label: ch.title,
          hookQuote,
        });
      }
    }
  }

  // Strategy 3: Transcript Hook Scanner (when no heatmap/chapters exist)
  if (chosenRanges.length < 4 && transcript.length >= 8) {
    const step = Math.max(10, Math.floor(safeLength / 2));
    const scoredWindows: Array<{
      start: number;
      end: number;
      score: number;
      hookQuote?: string;
    }> = [];

    for (let start = 0; start + safeLength <= totalDuration; start += step) {
      const snapped = snapWindowToSentenceBoundaries(
        start,
        start + safeLength,
        transcript,
        totalDuration
      );
      const { hookScore, flowScore, hookQuote } = scoreTranscriptWindow(
        transcript,
        snapped.start,
        snapped.end
      );
      const pct = Math.min(
        96,
        Math.max(70, Math.round(62 + (hookScore * 0.6 + flowScore * 0.4) * 34))
      );
      scoredWindows.push({
        start: snapped.start,
        end: snapped.end,
        score: pct,
        hookQuote,
      });
    }

    scoredWindows.sort((a, b) => b.score - a.score);
    for (const win of scoredWindows) {
      if (chosenRanges.length >= 4) break;
      if (!overlapsExisting(win, chosenRanges)) {
        chosenRanges.push({
          start: win.start,
          end: win.end,
          score: win.score,
          reason: "Transcript Hook & Speaking Pacing Peak",
          hookQuote: win.hookQuote,
        });
      }
    }
  }

  // Strategy 4: Golden-ratio structural spread fallback
  if (chosenRanges.length < 4) {
    const anchors =
      totalDuration <= safeLength + 8
        ? [0]
        : [
            Math.min(12, Math.floor(totalDuration * 0.08)),
            Math.floor(totalDuration * 0.35),
            Math.floor(totalDuration * 0.62),
            Math.floor(totalDuration * 0.84),
          ];

    const reasons = [
      "Opening Hook Segment",
      "Rising-Action Highlight",
      "Mid-Video Climax Window",
      "Late-Video Key Takeaway",
    ];

    anchors.forEach((anchor, idx) => {
      if (chosenRanges.length >= 4) return;
      const win = clampWindow(
        anchor + safeLength * 0.35,
        safeLength,
        totalDuration
      );
      const snapped = snapWindowToSentenceBoundaries(
        win.start,
        win.end,
        transcript,
        totalDuration
      );
      if (!overlapsExisting(snapped, chosenRanges, 3)) {
        const { hookQuote } = scoreTranscriptWindow(
          transcript,
          snapped.start,
          snapped.end
        );
        chosenRanges.push({
          start: snapped.start,
          end: snapped.end,
          score: 82 - idx * 4,
          reason: reasons[idx] || "Highlight Segment",
          hookQuote,
        });
      }
    });
  }

  chosenRanges.sort((a, b) => b.score - a.score);

  const clips: ShortClipCandidate[] = chosenRanges.map((item, index) => {
    const relativeCaptions = extractRelativeCaptions(
      transcript,
      item.start,
      item.end
    );
    const { blurfitToken, verticalToken, originalToken } = buildClipTokens(
      url,
      videoTitle,
      index,
      item.start,
      item.end,
      relativeCaptions
    );

    return {
      id: `short-${index + 1}`,
      title: item.label || `Viral Short #${index + 1}`,
      startTime: item.start,
      endTime: item.end,
      durationSeconds: item.end - item.start,
      score: item.score,
      reason: item.reason,
      hookQuote: item.hookQuote,
      hasCaptions: relativeCaptions.length > 0,
      blurfitToken,
      verticalToken,
      originalToken,
    };
  });

  return {
    videoId: meta.videoId,
    title: videoTitle,
    author: meta.author,
    thumbnail: meta.thumbnail,
    videoDurationSeconds: totalDuration,
    strategy,
    hasTranscript: transcript.length > 0,
    clips,
  };
}
