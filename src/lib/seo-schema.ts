import { PlatformConfig, SITE_CONFIG } from "./platforms";

export function buildHomeJsonLd() {
  const baseUrl = SITE_CONFIG.url.replace(/\/+$/, "");
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_CONFIG.name,
      alternateName: "SocialSnap — Stark Project",
      url: baseUrl,
      description: SITE_CONFIG.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_CONFIG.name,
      url: baseUrl,
      description: SITE_CONFIG.description,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Which platforms does SocialSnap support?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "SocialSnap supports YouTube (up to 8K/4K & vertical Shorts), TikTok, Instagram, Twitter/X, Reddit (with audio merge), Pinterest (images, GIFs & video Pins), Threads, Dailymotion, and Mega.nz public file links.",
          },
        },
        {
          "@type": "Question",
          name: "Can I download Reddit videos with sound and YouTube videos in 8K or 4K?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. SocialSnap merges separate v.redd.it audio and video tracks into one MP4 for Reddit, and fetches YouTube streams up to 8K (4320p) with automatic 4K/1080p fallback plus a Smart Shorts Cutter.",
          },
        },
        {
          "@type": "Question",
          name: "Does SocialSnap require registration or store my login?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No account or sign-in is required. Download parameters are sealed inside AES-256-GCM encrypted server tokens and no social account credentials are stored.",
          },
        },
      ],
    },
  ];
}

export function buildPlatformJsonLd(platform: PlatformConfig) {
  const baseUrl = SITE_CONFIG.url.replace(/\/+$/, "");
  const pageUrl = `${baseUrl}/${platform.slug}`;

  return [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: `${SITE_CONFIG.name} ${platform.name} Downloader`,
      url: pageUrl,
      description: platform.seo.description,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `How to use ${platform.name} Downloader`,
      description: platform.seo.subtitle,
      step: platform.howToSteps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.title,
        text: step.description,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: platform.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: baseUrl,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: `${platform.name} Downloader`,
          item: pageUrl,
        },
      ],
    },
  ];
}
