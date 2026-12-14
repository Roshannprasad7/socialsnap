"use client";

import { useState } from "react";
import { X } from "lucide-react";

export function SideBottomAd() {
  const [dismissed, setDismissed] = useState(false);

  return (
    <aside
      aria-label="Sponsored Side Ad"
      className={
        dismissed
          ? "hidden"
          : "fixed right-3 bottom-3 z-40 w-[250px] rounded-xl border border-stone-200/90 bg-white/95 p-2 shadow-xl shadow-stone-900/10 backdrop-blur transition-colors dark:border-neutral-700/90 dark:bg-neutral-900/95 dark:shadow-black/50 sm:right-5 sm:bottom-5 sm:w-[300px]"
      }
    >
      <div className="mb-1 flex items-center justify-between px-1">
        <span className="text-[10px] font-medium uppercase tracking-wider text-stone-400 dark:text-stone-500">
          Sponsored
        </span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Close ad"
          className="rounded p-0.5 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-neutral-800 dark:hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div
        id="container-4381ac4e4f5d1e9f89a624932cfb3c6b"
        className="max-h-[260px] overflow-hidden rounded-lg"
      />
    </aside>
  );
}
