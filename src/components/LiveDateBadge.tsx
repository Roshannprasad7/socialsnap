"use client";

import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";

function formatLocalDate(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function LiveDateBadge() {
  const [dateLabel, setDateLabel] = useState<string>("");

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    function updateAndSchedule() {
      const now = new Date();
      setDateLabel(formatLocalDate(now));

      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        1
      );
      const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
      timer = setTimeout(updateAndSchedule, msUntilMidnight);
    }

    updateAndSchedule();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!dateLabel) {
    return null;
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-stone-200">
      <CalendarDays className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
      <span>{dateLabel}</span>
    </span>
  );
}
