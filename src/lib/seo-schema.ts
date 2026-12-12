import { PlatformConfig, SITE_CONFIG } from "./platforms";

export function buildHomeJsonLd() {
  const baseUrl = SITE_CONFIG.url.replace(/\/+$/, "");
  return {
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
  };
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
