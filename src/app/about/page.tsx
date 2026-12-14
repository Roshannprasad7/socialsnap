import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PLATFORMS, SITE_CONFIG } from "@/lib/platforms";

export const metadata: Metadata = {
  title: `About ${SITE_CONFIG.name} — Stark Project`,
  description: `Learn how ${SITE_CONFIG.name} works: 9 supported platforms, AES-256-GCM encrypted download tokens, Light & Dark theme support, and privacy-first architecture.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Stark Project</span>
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-white">
          About {SITE_CONFIG.name}
        </h1>
      </div>

      <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        {SITE_CONFIG.name} ({SITE_CONFIG.tagline}) is an all-in-one web utility
        built under <strong>Stark Project</strong> to inspect public media links
        and deliver clean video, audio, GIF, image, and cloud file downloads
        across desktop and mobile browsers without forced sign-ups or desktop
        software installs.
      </p>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-white">
          Supported Platforms ({PLATFORMS.length})
        </h2>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          {SITE_CONFIG.name} supports dedicated platform pages and automatic URL
          detection for{" "}
          {PLATFORMS.map((p, idx) => (
            <span key={p.id}>
              <Link
                href={`/${p.slug}`}
                className="font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
              >
                {p.name}
              </Link>
              {idx < PLATFORMS.length - 1 ? ", " : "."}
            </span>
          ))}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-white">
          Security &amp; Privacy Design
        </h2>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          Download parameters and upstream CDN links are sealed inside
          short-lived AES-256-GCM encrypted server tokens. Private/local network
          ranges are blocked against SSRF, and no third-party social account
          passwords are ever requested or stored.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-white">
          Explore Guides &amp; Policies
        </h2>
        <div className="flex flex-wrap gap-4 text-sm font-medium">
          <Link
            href="/guides"
            className="text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Format &amp; Downloader Guides
          </Link>
          <Link
            href="/privacy"
            className="text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Terms of Service
          </Link>
          <Link
            href="/dmca"
            className="text-emerald-700 hover:underline dark:text-emerald-400"
          >
            DMCA &amp; Copyright
          </Link>
        </div>
      </section>
    </article>
  );
}
