import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { SITE_CONFIG } from "@/lib/platforms";

export const metadata: Metadata = {
  title: "Guides & Tips — 8K Videos, Shorts, Reddit Audio & Pinterest GIFs",
  description:
    "Step-by-step guides for downloading YouTube 8K/4K videos, clipping 9:16 vertical Shorts, merging Reddit v.redd.it audio, saving Pinterest GIFs, and decrypting Mega files.",
  keywords: [
    "how to download reddit video with audio",
    "youtube 8k video downloader guide",
    "clip youtube video into 9:16 shorts",
    "download pinterest animated gif original",
    "save threads video and photos",
  ],
  alternates: { canonical: "/guides" },
};

const GUIDES = [
  {
    title: "Save YouTube Videos up to 8K / 4K and Clip Vertical Shorts",
    slug: "/youtube-downloader",
    cta: "Open YouTube Downloader & Shorts Cutter",
    summary:
      "YouTube stores high-resolution 1440p, 4K (2160p), and 8K (4320p) streams separately from audio tracks. SocialSnap fetches both streams and merges them into a standard MP4 file—and falls back automatically to 4K or 1080p when 8K isn't available.",
    bullets: [
      "Use the Smart Shorts Generator below the YouTube box to detect high-retention highlights, chapters, and transcript hooks.",
      "Choose 9:16 Pro (Blur Fit) to keep full widescreen framing with a blurred vertical backdrop, or 9:16 Full Crop for center-focused clips.",
      "Enable burned-in captions before downloading when captions are available on the source video.",
    ],
  },
  {
    title: "Download Reddit Videos with Sound (v.redd.it Audio Merge)",
    slug: "/reddit-downloader",
    cta: "Open Reddit Downloader",
    summary:
      "Reddit hosts video and audio in separate DASH files on v.redd.it, which is why plain browser extensions often save silent MP4s. SocialSnap detects both tracks and muxes them together cleanly.",
    bullets: [
      "Copy any full post URL (reddit.com/r/...) or mobile share link (redd.it).",
      "Pick your desired HD resolution—audio is merged automatically during download.",
    ],
  },
  {
    title: "Download Pinterest Animated GIFs and Original-Resolution Pins",
    slug: "/pinterest-downloader",
    cta: "Open Pinterest Downloader",
    summary:
      "Many pins serve compressed 564x/736x previews by default. SocialSnap inspects pinimg.com assets across global Pinterest domains (including regional subdomains and pin.it short links) and resolves original /originals/ assets when available.",
    bullets: [
      "Animated GIF pins are detected separately so you save the looping .gif instead of a static first frame.",
      "Video pins expose direct HD MP4 downloads alongside the pin cover image.",
    ],
  },
  {
    title: "Save TikTok, Instagram Reels, Threads, X/Twitter & Dailymotion Media",
    slug: "/tiktok-downloader",
    cta: "Browse TikTok Downloader",
    summary:
      "Each platform uses different media containers—TikTok and Instagram MP4s, X/Twitter looping GIFs (stored as MP4 by X), Meta Threads videos/photos, and Dailymotion HD streams.",
    bullets: [
      "Paste any public post link on the homepage hub to auto-detect the platform automatically, or open a dedicated platform page.",
      "For audio-only needs on YouTube, TikTok, or Dailymotion, pick Audio Only (MP3) directly from the format grid.",
    ],
  },
  {
    title: "Understanding Mega.nz #Key Links and Encrypted Download Tokens",
    slug: "/mega-downloader",
    cta: "Open Mega Downloader",
    summary:
      "Mega encrypts public file names and bytes end-to-end with AES-128-CTR using the key after the # fragment. SocialSnap reads public file metadata and streams decrypted bytes on demand without storing files on disk.",
    bullets: [
      "Always include the full link with the #decryptionKey fragment after #.",
      "All SocialSnap extraction responses seal upstream URLs inside short-lived AES-256-GCM server tokens.",
    ],
  },
];

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="mb-10 space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Media Format &amp; Downloader Guides</span>
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
          How to Save Videos, Shorts, Audio &amp; GIFs Cleanly
        </h1>
        <p className="text-base leading-relaxed text-stone-600 dark:text-stone-300">
          Practical guides explaining 8K/4K stream merging, Reddit audio tracks,
          Pinterest original GIFs, vertical Shorts clipping, and encrypted streaming
          on {SITE_CONFIG.name}.
        </p>
      </div>

      <div className="space-y-6">
        {GUIDES.map((guide) => (
          <article
            key={guide.title}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/75"
          >
            <h2 className="text-xl font-bold text-stone-900 dark:text-white">
              {guide.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              {guide.summary}
            </p>
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-stone-700 dark:text-stone-300">
              {guide.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
            <div className="mt-5">
              <Link
                href={guide.slug}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                <span>{guide.cta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
