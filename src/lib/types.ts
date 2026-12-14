export type PlatformId =
  | "youtube"
  | "twitter"
  | "instagram"
  | "mega"
  | "tiktok"
  | "reddit"
  | "pinterest"
  | "threads"
  | "dailymotion";

export interface MediaFormat {
  id: string;
  label: string;
  quality: string;
  ext: string;
  type: "video" | "audio" | "image" | "file";
  fileSize?: string;
  hasAudio?: boolean;
  directUrl?: string;
  httpHeaders?: Record<string, string>;
  needsMerge?: boolean;
  token?: string;
}

export interface ExtractionResult {
  platform: PlatformId;
  title: string;
  author?: string;
  duration?: string;
  thumbnail?: string;
  originalUrl: string;
  formats: MediaFormat[];
  notice?: string;
  requiresSetup?: boolean;
}

export interface CaptionSegment {
  start: number;
  end: number;
  text: string;
}

export interface ShortClipCandidate {
  id: string;
  title: string;
  startTime: number;
  endTime: number;
  durationSeconds: number;
  score: number;
  reason: string;
  hookQuote?: string;
  hasCaptions?: boolean;
  blurfitToken: string;
  verticalToken: string;
  originalToken: string;
}

export interface ShortsGenerationResult {
  videoId: string;
  title: string;
  author?: string;
  thumbnail?: string;
  videoDurationSeconds: number;
  strategy: string;
  hasTranscript: boolean;
  clips: ShortClipCandidate[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
