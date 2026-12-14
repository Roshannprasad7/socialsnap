import Link from "next/link";
import { Globe2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { FooterAdBanner } from "@/components/FooterAdBanner";
import { LiveDateBadge } from "@/components/LiveDateBadge";
import { SideBottomAd } from "@/components/SideBottomAd";
import { VisitorTracker } from "@/components/VisitorTracker";
import { PLATFORMS, SITE_CONFIG } from "@/lib/platforms";

export function Footer() {
  const videoPlatforms = PLATFORMS.filter((p) =>
    ["youtube", "tiktok", "instagram", "twitter", "dailymotion"].includes(p.id)
  );
  const socialAndCloudPlatforms = PLATFORMS.filter(
    (p) => !["youtube", "tiktok", "instagram", "twitter", "dailymotion"].includes(p.id)
  );

  return (
    <footer className="border-t border-stone-200 bg-white transition-colors dark:border-neutral-800 dark:bg-neutral-950">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-bold text-stone-900 dark:text-white"
            >
              <BrandLogo className="h-8 w-8" />
              <span>{SITE_CONFIG.name}</span>
            </Link>
            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              {SITE_CONFIG.tagline}. Fast media inspection, encrypted download
              tokens, and clean worldwide browser access.
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Globe2 className="h-3.5 w-3.5" />
              <span>Global Region-Friendly Access</span>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-300">
              Video & Shorts Tools
            </h3>
            <ul className="space-y-2 text-sm">
              {videoPlatforms.map((platform) => (
                <li key={platform.id}>
                  <Link
                    href={`/${platform.slug}`}
                    className="text-stone-700 transition-colors hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
                  >
                    {platform.name} Downloader
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-300">
              Social, Images & Cloud
            </h3>
            <ul className="space-y-2 text-sm">
              {socialAndCloudPlatforms.map((platform) => (
                <li key={platform.id}>
                  <Link
                    href={`/${platform.slug}`}
                    className="text-stone-700 transition-colors hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
                  >
                    {platform.name} Downloader
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-300">
              Resources &amp; Legal
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/guides"
                  className="text-stone-700 transition-colors hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
                >
                  Guides &amp; Tips
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-stone-700 transition-colors hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
                >
                  About SocialSnap
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-stone-700 transition-colors hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-stone-700 transition-colors hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/dmca"
                  className="text-stone-700 transition-colors hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
                >
                  DMCA & Copyright
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <VisitorTracker />

        <div className="mt-8 flex flex-col items-center justify-center gap-6 lg:flex-row lg:items-start">
          <FooterAdBanner />
          <SideBottomAd />
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-stone-200 pt-6 text-xs text-stone-600 dark:border-neutral-800 dark:text-stone-400 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.name} —{" "}
            <span className="font-semibold text-stone-800 dark:text-stone-200">
              Stark Project
            </span>
            . All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <LiveDateBadge />
            <span>
              {SITE_CONFIG.name} does not host copyrighted media on its servers.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
