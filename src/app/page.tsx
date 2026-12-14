import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Lock, ShieldCheck, Zap } from "lucide-react";
import { DownloaderWidget } from "@/components/DownloaderWidget";
import { HOME_THEME, PLATFORMS, SITE_CONFIG } from "@/lib/platforms";
import { buildHomeJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — YouTube, TikTok, Instagram, Reddit, Pinterest & More`,
  description: SITE_CONFIG.description,
  keywords: [
    "socialsnap",
    "social media downloader",
    "youtube 8k video downloader",
    "youtube shorts cutter",
    "reddit video downloader with audio",
    "pinterest gif downloader",
    "tiktok video downloader",
    "instagram reels downloader",
    "threads video downloader",
    "twitter video downloader",
    "dailymotion video downloader",
    "mega file downloader",
  ],
  alternates: {
    canonical: "/",
  },
};

const GLOBAL_HIGHLIGHTS = [
  {
    icon: Zap,
    title: "Auto-Detects 9 Platforms",
    description:
      "Paste any link from YouTube, TikTok, Instagram, Twitter/X, Reddit, Pinterest, Threads, Dailymotion, or Mega.",
  },
  {
    icon: Lock,
    title: "Encrypted Token Pipeline",
    description:
      "Download URLs and upstream CDN paths are sealed inside AES-256-GCM encrypted server tokens and Mega AES-CTR decryption.",
  },
  {
    icon: ShieldCheck,
    title: "Responsive & Ad-Trap-Free",
    description:
      "Clean Light & Dark mode interface tailored for phones, tablets, and desktops with zero popup traps.",
  },
];

export default function HomePage() {
  const jsonLd = buildHomeJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className={`relative overflow-hidden ${HOME_THEME.pageBackdrop}`}>
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 -top-40 h-96 bg-gradient-to-b ${HOME_THEME.heroGlow} blur-3xl`}
        />

        <div className="relative mx-auto max-w-5xl px-4 pt-12 pb-20 sm:px-6 sm:pt-18">
          {/* Hero */}
          <div className="mx-auto max-w-3xl text-center">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold ${HOME_THEME.badge}`}
            >
              All-in-One Media, Image & Cloud Downloader
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-5xl">
              Download Videos, GIFs & Files{" "}
              <span className={HOME_THEME.heroTitleAccent}>
                in One Place
              </span>
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-600 dark:text-stone-300 sm:text-lg">
              Save 8K/4K MP4 videos, Reels, TikToks, Reddit audio-merged clips, Pinterest images/GIFs, Threads, Dailymotion, and Mega files — fast, encrypted, and mobile-ready.
            </p>
          </div>

          {/* Unified Downloader Input */}
          <div className="mx-auto mt-9 max-w-3xl">
            <DownloaderWidget />
          </div>

          {/* Dedicated Platform Directory */}
          <section className="mt-16">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
                  Dedicated Platform Downloaders
                </h2>
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
                  Open any dedicated page for platform-native colors, tailored formats, and tools like the YouTube Shorts Generator.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PLATFORMS.map((platform) => (
                <Link
                  key={platform.id}
                  href={`/${platform.slug}`}
                  className={`group relative overflow-hidden rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all dark:border-neutral-800 dark:bg-neutral-900/80 ${platform.theme.cardHover}`}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${platform.accentGradient} opacity-0 transition-opacity group-hover:opacity-100`}
                  />
                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex rounded-md border px-2.5 py-0.5 text-xs font-semibold ${platform.badgeColor}`}
                      >
                        {platform.category}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-stone-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-stone-900 dark:text-stone-300 dark:group-hover:text-white" />
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-stone-900 dark:text-white">
                      <span className={platform.theme.heroTitleAccent}>
                        {platform.name}
                      </span>{" "}
                      Downloader
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                      {platform.tagline}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {platform.supportedFormats.slice(0, 3).map((fmt) => (
                        <span
                          key={fmt}
                          className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700 dark:bg-neutral-800 dark:text-stone-200"
                        >
                          {fmt}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Architecture / UX Highlights */}
          <section className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-3">
            {GLOBAL_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/70"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${HOME_THEME.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-stone-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Long-Tail SEO Guides & FAQ */}
          <section className="mt-16 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/70 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-stone-900 dark:text-white">
                  Built for High-Quality Media, Audio Merge &amp; Vertical Shorts
                </h2>
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
                  Learn how SocialSnap handles 8K/4K YouTube streams, Reddit v.redd.it audio merging, Pinterest animated GIFs, and Mega AES-CTR decryption.
                </p>
              </div>
              <Link
                href="/guides"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-stone-300 bg-stone-100 px-4 py-2.5 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-200 dark:border-neutral-700 dark:bg-neutral-800 dark:text-stone-100 dark:hover:bg-neutral-700"
              >
                <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Read Media Guides</span>
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-stone-200 pt-6 dark:border-neutral-800 md:grid-cols-3">
              <div>
                <h3 className="text-sm font-semibold text-stone-900 dark:text-white">
                  YouTube 8K/4K &amp; Shorts Generator
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                  Inspect streams up to 8K (4320p) with automatic 4K/1080p fallback, or clip long videos into 9:16 Blur Fit Shorts with optional captions on the{" "}
                  <Link href="/youtube-downloader" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                    YouTube Downloader
                  </Link>
                  .
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-stone-900 dark:text-white">
                  Reddit Audio Merge &amp; Pinterest GIFs
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                  Save complete{" "}
                  <Link href="/reddit-downloader" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                    Reddit MP4s with sound
                  </Link>{" "}
                  and resolve original-resolution{" "}
                  <Link href="/pinterest-downloader" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                    Pinterest images &amp; animated GIFs
                  </Link>
                  .
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-stone-900 dark:text-white">
                  TikTok, Instagram, Threads, X &amp; Mega
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                  Fast direct streaming for{" "}
                  <Link href="/tiktok-downloader" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                    TikTok
                  </Link>
                  ,{" "}
                  <Link href="/instagram-downloader" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                    Instagram
                  </Link>
                  ,{" "}
                  <Link href="/threads-downloader" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                    Threads
                  </Link>
                  , and decrypted{" "}
                  <Link href="/mega-downloader" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                    Mega.nz files
                  </Link>
                  .
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
