"use client";

import { useEffect, useRef, useState } from "react";
import { Users } from "lucide-react";

interface VisitorStats {
  totalVisits: number;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function RollingDigit({ digit }: { digit: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-8 w-5 overflow-hidden rounded-md border border-stone-200 bg-white font-mono text-sm font-bold text-stone-900 shadow-sm transition-colors dark:border-neutral-700/90 dark:bg-neutral-950 dark:text-stone-100 sm:h-9 sm:w-6 sm:text-base"
    >
      <span
        className="flex w-full flex-col transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
        style={{ transform: `translateY(-${digit * 10}%)` }}
      >
        {DIGITS.map((n) => (
          <span
            key={n}
            className="flex h-8 w-full shrink-0 items-center justify-center leading-none sm:h-9"
          >
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

function ScrollingCounter({
  value,
  minDigits = 4,
}: {
  value: number;
  minDigits?: number;
}) {
  const safe = Math.max(0, Math.floor(value));
  const padded = String(safe).padStart(minDigits, "0");
  const formatted = padded.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return (
    <span
      aria-label={`Total Visitors: ${safe.toLocaleString()}`}
      className="inline-flex items-center gap-0.5 select-none"
    >
      {Array.from(formatted).map((char, index) => {
        const key = `pos-${formatted.length - index}`;
        if (char === ",") {
          return (
            <span
              key={key}
              aria-hidden="true"
              className="px-0.5 pb-0.5 font-mono text-sm font-bold text-stone-400 dark:text-stone-500"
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

function checkIsNewVisit(): boolean {
  const visitedKey = "socialsnap-visitor-counted";
  try {
    if (!sessionStorage.getItem(visitedKey)) {
      sessionStorage.setItem(visitedKey, "1");
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function VisitorTracker() {
  const [totalVisits, setTotalVisits] = useState(0);
  const registeredRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function registerVisit() {
      try {
        if (!registeredRef.current) {
          registeredRef.current = true;
          const isNewVisit = checkIsNewVisit();
          const res = await fetch("/api/visitors", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isNewVisit }),
          });
          if (!res.ok) return;
          const json = (await res.json()) as { success?: boolean; data?: VisitorStats };
          if (active && json.success && json.data) {
            setTotalVisits(json.data.totalVisits);
          }
          return;
        }

        const res = await fetch("/api/visitors", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { success?: boolean; data?: VisitorStats };
        if (active && json.success && json.data) {
          setTotalVisits(json.data.totalVisits);
        }
      } catch {
        // Ignore transient offline network errors
      }
    }

    const kickoff = setTimeout(() => {
      registerVisit();
    }, 120);

    const interval = setInterval(() => {
      registerVisit();
    }, 20000);

    return () => {
      active = false;
      clearTimeout(kickoff);
      clearInterval(interval);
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

        <ScrollingCounter value={totalVisits} minDigits={4} />
      </div>
    </div>
  );
}
