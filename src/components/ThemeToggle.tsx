"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const isDark = root.classList.contains("dark");
    const next = isDark ? "light" : "dark";
    root.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("snapvault-theme", next);
    } catch {
      // ignore storage restrictions
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark and light theme"
      title="Switch Light / Dark mode"
      className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-sm transition-colors hover:bg-stone-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-stone-200 dark:hover:bg-neutral-800"
    >
      <Sun className="hidden h-3.5 w-3.5 text-amber-400 dark:block" />
      <Moon className="block h-3.5 w-3.5 text-stone-600 dark:hidden" />
      <span className="hidden dark:inline">Light</span>
      <span className="inline dark:hidden">Dark</span>
    </button>
  );
}
