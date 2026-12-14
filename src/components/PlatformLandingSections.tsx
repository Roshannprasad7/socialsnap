import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ChevronDown, Sparkles } from "lucide-react";
import { PLATFORMS, PlatformConfig, SITE_CONFIG } from "@/lib/platforms";

interface PlatformLandingSectionsProps {
  platform: PlatformConfig;
}

export function PlatformLandingSections({
  platform,
}: PlatformLandingSectionsProps) {
  const otherPlatforms = PLATFORMS.filter((p) => p.id !== platform.id);
  const theme = platform.theme;

  return (
    <div className="space-y-16">
      {/* Supported Formats & Technical Note */}
      <section className={`rounded-2xl border p-6 sm:p-8 ${theme.surfaceTint}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-stone-900 dark:text-white">
              Supported {platform.name} Formats
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
              Clean browser-compatible downloads with zero watermarks or forced installers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {platform.supportedFormats.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 shadow-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-stone-100"
              >
                <CheckCircle2 className={`h-3.5 w-3.5 ${theme.iconText}`} />
                {item}
              </span>
            ))}
          </div>
        </div>

        {platform.technicalNote && (
          <p className="mt-5 rounded-xl border border-stone-200/80 bg-white/80 px-4 py-3 text-xs leading-relaxed text-stone-600 dark:border-neutral-700 dark:bg-neutral-950/80 dark:text-stone-300">
            {platform.technicalNote}
          </p>
        )}
      </section>

      {/* Feature Grid */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
            Why Use {SITE_CONFIG.name} for{" "}
            <span className={theme.heroTitleAccent}>{platform.name}</span>?
          </h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
            Built for speed, clean UX, and encrypted server-side media extraction.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {platform.features.map((feature) => (
            <div
              key={feature.title}
              className={`rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-colors dark:border-neutral-800 dark:bg-neutral-900/80 ${theme.cardHover}`}
            >
              <h3 className="flex items-center gap-2 text-base font-semibold text-stone-900 dark:text-white">
                <Sparkles className={`h-4 w-4 ${theme.iconText}`} />
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3-Step How-To Guide */}
      <section>
        <h2 className="mb-6 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
          How to Download from{" "}
          <span className={theme.heroTitleAccent}>{platform.name}</span> in 3 Steps
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {platform.howToSteps.map((step, index) => (
            <div
              key={step.title}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/80"
            >
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg font-mono text-sm font-bold ${theme.stepBadge}`}
              >
                0{index + 1}
              </span>
              <h3 className="mt-4 text-base font-semibold text-stone-900 dark:text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section>
        <h2 className="mb-6 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
          <span className={theme.heroTitleAccent}>{platform.name}</span>{" "}
          Downloader FAQ
        </h2>
        <div className="space-y-3">
          {platform.faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm open:border-stone-300 dark:border-neutral-800 dark:bg-neutral-900/80 dark:open:border-neutral-600"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-stone-900 dark:text-white sm:text-base">
                <span>{faq.question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-stone-600 transition-transform group-open:rotate-180 dark:text-stone-200" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Cross-Platform Internal Links (SEO Hub Structure) */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight text-stone-900 dark:text-white">
            Other Supported Downloaders
          </h2>
          <div className="flex items-center gap-4">
            <Link
              href="/guides"
              className={`text-xs font-semibold hover:underline ${theme.iconText}`}
            >
              Media Format Guides
            </Link>
            <Link
              href="/"
              className={`text-xs font-semibold hover:underline ${theme.iconText}`}
            >
              View All-in-One Hub
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {otherPlatforms.map((other) => (
            <Link
              key={other.id}
              href={`/${other.slug}`}
              className={`group rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition-all dark:border-neutral-800 dark:bg-neutral-900/80 ${other.theme.cardHover}`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-semibold ${other.badgeColor}`}
                >
                  {other.shortName}
                </span>
                <ArrowUpRight className="h-4 w-4 text-stone-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-stone-900 dark:text-stone-300 dark:group-hover:text-white" />
              </div>
              <p className="mt-3 text-sm font-semibold text-stone-900 dark:text-white">
                <span className={other.theme.heroTitleAccent}>{other.name}</span>{" "}
                Downloader
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-stone-600 dark:text-stone-300">
                {other.tagline}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
