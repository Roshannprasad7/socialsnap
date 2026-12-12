import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { PLATFORMS } from "@/lib/platforms";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
        <SearchX className="h-7 w-7" />
      </span>

      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600 dark:text-stone-300">
        The downloader page you requested does not exist. Jump back to the main hub or pick a supported social media platform below.
      </p>

      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 hover:from-emerald-500 hover:to-teal-500"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home Hub
      </Link>

      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {PLATFORMS.map((platform) => (
          <Link
            key={platform.id}
            href={`/${platform.slug}`}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-80 ${platform.badgeColor}`}
          >
            {platform.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
