"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

interface VisitorStats {
  totalVisits: number;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function RollingDigit({ digit }: { digit: number }) {
  const [displayDigit, setDisplayDigit] = useState(0);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setDisplayDigit(digit);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [digit]);

  return (
    <span
      aria-hidden="true"
      className="inline-flex rounded-md border border-stone-200 bg-white shadow-sm transition-colors dark:border-neutral-700/90 dark:bg-neutral-950"
    >
      <span className="relative block h-7 w-5 overflow-hidden font-mono text-sm font-bold text-stone-900 dark:text-stone-100 sm:h-8 sm:w-6 sm:text-base">
        <span
          className="flex w-full flex-col transition-transform duration-300 ease-out will-change-transform motion-reduce:transition-none"
          style={{ transform: `translate3d(0, -${displayDigit * 10}%, 0)` }}
        >
          {DIGITS.map((n) => (
            <span
              key={n}
              className="flex h-7 w-full shrink-0 items-center justify-center leading-none tabular-nums sm:h-8"
            >
              {n}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}

function ScrollingCounter({ value }: { value: number }) {
  const safe = Math.max(0, Math.floor(value));
  const formatted = String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return (
    <span
      aria-label={`Total Visitors: ${safe.toLocaleString()}`}
      className="inline-flex items-center gap-1 select-none"
    >
      {Array.from(formatted).map((char, index) => {
        const key = `pos-${formatted.length - index}`;
        if (char === ",") {
          return (
            <span
              key={key}
              aria-hidden="true"
              className="inline-flex h-7 items-center font-mono text-sm font-bold leading-none text-stone-400 dark:text-stone-500 sm:h-8 sm:text-base"
            >
              ,
            </span>
          );
        }
        return <RollingDigit key={key} digit={Number(char)} />;
      })}
    </span>
  );
}

export function VisitorTracker() {
  const [totalVisits, setTotalVisits] = useState<number>(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function registerVisit() {
      try {
        const res = await fetch("/api/visitors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isNewVisit: true }),
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = (await res.json()) as { success?: boolean; data?: VisitorStats };
        if (active && json.success && json.data) {
          setTotalVisits(json.data.totalVisits);
        }
      } catch {
        // Ignore transient offline errors or unmount abort
      }
    }

    async function pollVisits() {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch(`/api/visitors?_t=${Date.now()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = (await res.json()) as { success?: boolean; data?: VisitorStats };
        if (active && json.success && json.data) {
          setTotalVisits(json.data.totalVisits);
        }
      } catch {
        // Ignore transient errors
      }
    }

    const kickoff = setTimeout(registerVisit, 20);
    const interval = setInterval(pollVisits, 5000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        pollVisits();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      clearTimeout(kickoff);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      controller.abort();
    };
  }, []);

  return (
    <div className="mt-10 rounded-2xl border border-stone-200/90 bg-stone-50/90 px-4 py-3.5 shadow-sm transition-colors dark:border-neutral-800 dark:bg-neutral-900/80 sm:px-5 sm:py-4">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Users className="h-4 w-4" />
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 flex h-2.5 w-2.5"
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
          </span>
          <div>
            <div className="text-sm font-semibold text-stone-900 dark:text-white">
              Total Visitors
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-400">
              Verified visits across SocialSnap worldwide
            </p>
          </div>
        </div>

        <ScrollingCounter value={totalVisits} />
      </div>
    </div>
  );
}
