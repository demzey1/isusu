"use client";

import { useEffect } from "react";

import { Moon, Sun } from "./icons";

const STORAGE_KEY = "isusu-theme";

function apply(theme: "light" | "dark") {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
}

export function ThemeToggle() {
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");

    function onSystemChange(event: MediaQueryListEvent) {
      try {
        if (!localStorage.getItem(STORAGE_KEY)) {
          apply(event.matches ? "dark" : "light");
        }
      } catch {
        // Storage can be blocked. The system preference still applies.
      }
    }

    query.addEventListener("change", onSystemChange);
    return () => query.removeEventListener("change", onSystemChange);
  }, []);

  function toggle() {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The theme still changes for this visit.
    }
    apply(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      title="Toggle theme"
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-transparent text-muted transition-colors duration-200 hover:border-line hover:bg-surface hover:text-text"
    >
      <Sun className="theme-sun h-5 w-5" />
      <Moon className="theme-moon h-5 w-5" />
    </button>
  );
}
