import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { DownloaderWidget } from "@/components/DownloaderWidget";
import { PlatformLandingSections } from "@/components/PlatformLandingSections";
import { YouTubeWorkspace } from "@/components/YouTubeWorkspace";
import { PLATFORM_BY_SLUG, PLATFORMS } from "@/lib/platforms";
import { buildPlatformJsonLd } from "@/lib/seo-schema";

interface PlatformPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PLATFORMS.map((platform) => ({
    slug: platform.slug,
  }));
}

export async function generateMetadata({
  params,
}: PlatformPageProps): Promise<Metadata> {
  const { slug } = await params;
  const platform = PLATFORM_BY_SLUG[slug];

  if (!platform) {
    return {};
  }

  return {
    title: platform.seo.title,
    description: platform.seo.description,
    keywords: platform.seo.keywords,
    alternates: {
      canonical: `/${platform.slug}`,
    },
    openGraph: {
      title: platform.seo.title,
      description: platform.seo.description,
      url: `/${platform.slug}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: platform.seo.title,
      description: platform.seo.description,
    },
  };
}

export default async function PlatformPage({ params }: PlatformPageProps) {
  const { slug } = await params;
  const platform = PLATFORM_BY_SLUG[slug];

  if (!platform) {
    notFound();
  }

  const jsonLd = buildPlatformJsonLd(platform);
  const theme = platform.theme;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className={`relative overflow-hidden ${theme.pageBackdrop}`}>
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 -top-36 h-80 bg-gradient-to-b ${theme.heroGlow} blur-3xl`}
        />

        <div className="relative mx-auto max-w-5xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-300"
          >
            <Link href="/" className="hover:text-stone-950 dark:hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-stone-500 dark:text-stone-400" />
            <span className="font-medium text-stone-900 dark:text-stone-100">
              {platform.name} Downloader
            </span>
          </nav>

          {/* Hero */}
          <div className="mx-auto max-w-3xl text-center">
            <span
              className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-semibold ${theme.badge}`}
            >
              {platform.category} • {platform.name}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-5xl">
              {(() => {
                const match = platform.seo.h1.match(
                  /^(Twitter \(X\)|[^\s]+)\s+(.*)$/
                );
                if (!match) return platform.seo.h1;
                return (
                  <>
                    <span className={theme.heroTitleAccent}>
                      {match[1]}
                    </span>{" "}
                    {match[2]}
                  </>
                );
              })()}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-600 dark:text-stone-300 sm:text-lg">
              {platform.seo.subtitle}
            </p>
          </div>

          {/* Dedicated Widget (+ Shorts Generator on YouTube page) */}
          <div className="mt-8">
            {platform.id === "youtube" ? (
              <YouTubeWorkspace platform={platform} />
            ) : (
              <div className="mx-auto max-w-3xl">
                <DownloaderWidget platform={platform} />
              </div>
            )}
          </div>

          {/* SEO Sections */}
          <div className="mt-16">
            <PlatformLandingSections platform={platform} />
          </div>
        </div>
      </div>
    </>
  );
}
