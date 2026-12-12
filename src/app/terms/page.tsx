import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/platforms";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of service for ${SITE_CONFIG.name}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-white">
        Terms of Service
      </h1>
      <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        By using {SITE_CONFIG.name}, you agree to use this service only for
        personal, authorized, or publicly permitted media downloads in
        compliance with applicable copyright laws and third-party platform
        terms.
      </p>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-white">Acceptable Use</h2>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          Automated scraping, excessive API abuse, or attempting to bypass
          private network protections via the extraction API is strictly
          prohibited.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-white">
          Service Availability
        </h2>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          Third-party platforms frequently update their streaming formats and
          anti-bot protections. {SITE_CONFIG.name} provides extraction tools on
          an as-is basis without uptime guarantees for external platforms.
        </p>
      </section>
    </article>
  );
}
