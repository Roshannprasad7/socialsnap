"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, Eye, Globe2, Users } from "lucide-react";

interface VisitorStats {
  totalVisits: number;
  todayVisits: number;
  liveNow: number;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function RollingDigit({ digit }: { digit: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-7 w-5 overflow-hidden rounded-md border border-stone-200 bg-white font-mono text-sm font-bold text-stone-900 shadow-sm transition-colors dark:border-neutral-700/90 dark:bg-neutral-950 dark:text-stone-100 sm:h-8 sm:w-[1.4rem] sm:text-base"
    >
      <span
        className="flex w-full flex-col transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
        style={{ transform: `translateY(-${digit * 10}%)` }}
      >
        {DIGITS.map((n) => (
          <span
            key={n}
            className="flex h-7 w-full shrink-0 items-center justify-center leading-none sm:h-8"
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
  minDigits = 1,
  label,
}: {
  value: number;
  minDigits?: number;
  label: string;
}) {
  const safe = Math.max(0, Math.floor(value));
  const padded = String(safe).padStart(minDigits, "0");
  const formatted = padded.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return (
    <span
      aria-label={`${label}: ${safe.toLocaleString()}`}
      className="inline-flex items-center gap-0.5 select-none"
    >
      {Array.from(formatted).map((char, index) => {
        // Key numeric slots from right to left so existing digits slide smoothly when length grows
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

function getOrCreateSessionId(): { sessionId: string; isNewVisit: boolean } {
  const sessionKey = "socialsnap-visitor-session";
  const visitedKey = "socialsnap-visitor-counted";
  let sessionId = "";
  let isNewVisit = false;

  try {
    sessionId = sessionStorage.getItem(sessionKey) || "";
    if (!sessionId) {
      sessionId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID().replace(/-/g, "")
          : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
      sessionStorage.setItem(sessionKey, sessionId);
    }
    if (!sessionStorage.getItem(visitedKey)) {
      isNewVisit = true;
      sessionStorage.setItem(visitedKey, "1");
    }
  } catch {
    sessionId = `${Date.now().toString(36)}fallback`;
  }

  return { sessionId, isNewVisit };
}

export function VisitorTracker() {
  const [stats, setStats] = useState<VisitorStats>({
    liveNow: 0,
    todayVisits: 0,
    totalVisits: 0,
  });
  const registeredRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function syncVisitor(initial: boolean) {
      try {
        if (initial && !registeredRef.current) {
          registeredRef.current = true;
          const { sessionId, isNewVisit } = getOrCreateSessionId();
          const res = await fetch("/api/visitors", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId, isNewVisit }),
          });
          if (!res.ok) return;
          const json = (await res.json()) as { success?: boolean; data?: VisitorStats };
          if (active && json.success && json.data) {
            setStats(json.data);
          }
          return;
        }

        const { sessionId } = getOrCreateSessionId();
        const res = await fetch("/api/visitors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, isNewVisit: false }),
        });
        if (!res.ok) return;
        const json = (await res.json()) as { success?: boolean; data?: VisitorStats };
        if (active && json.success && json.data) {
          setStats(json.data);
        }
      } catch {
        // Ignore transient offline network errors
      }
    }

    const kickoff = setTimeout(() => {
      syncVisitor(true);
    }, 120);

    const interval = setInterval(() => {
      syncVisitor(false);
    }, 15000);

    return () => {
      active = false;
      clearTimeout(kickoff);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="mt-10 rounded-2xl border border-stone-200/90 bg-stone-50/90 p-4 shadow-sm transition-colors dark:border-neutral-800 dark:bg-neutral-900/80 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Activity className="h-4 w-4" />
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 flex h-2.5 w-2.5"
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
          </span>
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-white">
              <span>Live Visitor Tracker</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-100/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300">
                Real-Time
              </span>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-400">
              Active sessions and verified page visits updated automatically.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-white/80 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-950/70 sm:flex-col sm:items-start sm:justify-center sm:gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Online Now
            </span>
            <ScrollingCounter value={stats.liveNow} minDigits={2} label="Online Now" />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-white/80 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-950/70 sm:flex-col sm:items-start sm:justify-center sm:gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
              <Eye className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              Today
            </span>
            <ScrollingCounter value={stats.todayVisits} minDigits={3} label="Today Visitors" />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-white/80 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-950/70 sm:flex-col sm:items-start sm:justify-center sm:gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
              <Users className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <Globe2 className="sr-only h-3.5 w-3.5" />
              Total Visits
            </span>
            <ScrollingCounter value={stats.totalVisits} minDigits={4} label="Total Visits" />
          </div>
        </div>
      </div>
    </div>
  );
}
