"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const listeners = new Set<() => void>();
let chosenInMemory: Theme | null = null;

function readStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

// The server cannot know the theme, so hydration uses null and the markup
// stays identical to the server render until the client takes over.
function getServerSnapshot(): null {
  return null;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const handleMediaChange = (event: MediaQueryListEvent) => {
    if (chosenInMemory !== null || readStoredTheme() !== null) return;
    document.documentElement.dataset.theme = event.matches ? "dark" : "light";
    onStoreChange();
  };
  media.addEventListener("change", handleMediaChange);
  return () => {
    listeners.delete(onStoreChange);
    media.removeEventListener("change", handleMediaChange);
  };
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function handleToggle() {
    const next: Theme = getSnapshot() === "dark" ? "light" : "dark";
    chosenInMemory = next;
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the theme still switches for this page.
    }
    notify();
  }

  const label = theme === null ? "Theme" : theme === "dark" ? "Dark" : "Light";
  const ariaLabel =
    theme === null
      ? "Theme. Switch color theme"
      : theme === "dark"
        ? "Theme: Dark. Switch to light theme"
        : "Theme: Light. Switch to dark theme";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={ariaLabel}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-nav-border px-3 text-sm font-semibold text-nav-muted transition-colors duration-150 hover:border-nav-text hover:text-nav-text md:px-4"
    >
      {label}
    </button>
  );
}
