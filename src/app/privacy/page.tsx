import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/platforms";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy for ${SITE_CONFIG.name}.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-white">
        Privacy Policy
      </h1>
      <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        {SITE_CONFIG.name} is designed to minimize data collection. You do not
        need to create an account or sign in to inspect public links.
      </p>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-white">
          Submitted Links & Temporary Files
        </h2>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          Submitted URLs are processed on demand to retrieve available media
          streams. Temporary muxed files created during active downloads are
          automatically deleted immediately after streaming completes.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-white">
          No Third-Party Account Storage
        </h2>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          We never ask for or store your YouTube, TikTok, Instagram, Twitter/X,
          Reddit, Pinterest, Threads, Dailymotion, or Mega personal login
          credentials. All download tokens are encrypted using AES-256-GCM.
        </p>
      </section>
    </article>
  );
}
