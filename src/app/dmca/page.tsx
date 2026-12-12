import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/platforms";

export const metadata: Metadata = {
  title: "DMCA & Copyright Policy",
  description: `Copyright and DMCA notice policy for ${SITE_CONFIG.name}.`,
  alternates: { canonical: "/dmca" },
};

export default function DmcaPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-white">
        DMCA & Copyright Policy
      </h1>
      <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        {SITE_CONFIG.name} operates strictly as a technical media-link inspection
        and pass-through utility. We do not host, index, cache, or store any
        user-submitted videos, audio files, or cloud archives on our servers.
      </p>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-white">
          User Responsibility
        </h2>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          Users are solely responsible for ensuring they have the legal right,
          permission, or fair-use basis to download content from third-party
          platforms.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-white">
          Takedown & Blocklist Requests
        </h2>
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          If you are a copyright owner or authorized agent and want specific
          URLs or domains blocked from processing, send a notice identifying the
          copyrighted work and specific URLs to your site administrator contact
          address.
        </p>
      </section>
    </article>
  );
}
