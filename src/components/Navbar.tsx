"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PLATFORMS, SITE_CONFIG } from "@/lib/platforms";

const PRIMARY_IDS = new Set([
  "youtube",
  "tiktok",
  "instagram",
  "twitter",
  "reddit",
]);

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryPlatforms = PLATFORMS.filter((p) => PRIMARY_IDS.has(p.id));
  const morePlatforms = PLATFORMS.filter((p) => !PRIMARY_IDS.has(p.id));
  const isMoreActive = morePlatforms.some((p) => pathname === `/${p.slug}`);

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-white/90 backdrop-blur-xl transition-colors dark:border-neutral-800 dark:bg-neutral-950/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 font-bold tracking-tight text-stone-900 dark:text-white"
        >
          <BrandLogo className="h-9 w-9 shadow-md shadow-emerald-600/15" />
          <span className="text-lg">{SITE_CONFIG.name}</span>
        </Link>

        <div className="hidden items-center gap-2 lg:flex">
          <nav className="flex items-center gap-1" aria-label="Primary">
            {primaryPlatforms.map((platform) => {
              const href = `/${platform.slug}`;
              const isActive = pathname === href;
              return (
                <Link
                  key={platform.id}
                  href={href}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? platform.theme.navActive
                      : "text-stone-700 hover:bg-stone-100 hover:text-stone-950 dark:text-stone-200 dark:hover:bg-neutral-800 dark:hover:text-white"
                  }`}
                >
                  {platform.shortName}
                </Link>
              );
            })}

            <div
              className="relative"
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-expanded={moreOpen}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isMoreActive
                    ? "bg-stone-200 text-stone-950 dark:bg-neutral-800 dark:text-white"
                    : "text-stone-700 hover:bg-stone-100 hover:text-stone-950 dark:text-stone-200 dark:hover:bg-neutral-800 dark:hover:text-white"
                }`}
              >
                <span>More</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    moreOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {moreOpen && (
                <div className="absolute right-0 top-full pt-2">
                  <div className="w-56 rounded-xl border border-stone-200 bg-white p-1.5 shadow-xl dark:border-neutral-700 dark:bg-neutral-900">
                    {morePlatforms.map((platform) => {
                      const href = `/${platform.slug}`;
                      const isActive = pathname === href;
                      return (
                        <Link
                          key={platform.id}
                          href={href}
                          onClick={() => setMoreOpen(false)}
                          className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            isActive
                              ? platform.theme.navActive
                              : "text-stone-700 hover:bg-stone-100 hover:text-stone-950 dark:text-stone-200 dark:hover:bg-neutral-800 dark:hover:text-white"
                          }`}
                        >
                          <span>{platform.name}</span>
                          <span className="text-[11px] text-stone-500 dark:text-stone-400">
                            {platform.category === "Cloud Storage" ? "Cloud" : "Media"}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>

          <div className="mx-1 h-5 w-px bg-stone-200 dark:bg-neutral-700" />
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white p-2 text-stone-800 hover:bg-stone-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-stone-100 dark:hover:bg-neutral-800"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="border-t border-stone-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950 lg:hidden"
          aria-label="Mobile"
        >
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`col-span-2 rounded-lg px-3 py-2 text-sm font-semibold sm:col-span-3 ${
                pathname === "/"
                  ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-500/25 dark:text-emerald-100"
                  : "text-stone-800 hover:bg-stone-100 dark:text-stone-100 dark:hover:bg-neutral-900"
              }`}
            >
              All-in-One Hub
            </Link>
            {PLATFORMS.map((platform) => {
              const href = `/${platform.slug}`;
              const isActive = pathname === href;
              return (
                <Link
                  key={platform.id}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? platform.theme.navActive
                      : "text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-neutral-900"
                  }`}
                >
                  {platform.shortName}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
