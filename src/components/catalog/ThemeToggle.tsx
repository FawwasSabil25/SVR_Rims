"use client";

import { useSyncExternalStore, type MouseEvent } from "react";

type Theme = "light" | "dark";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

const STORAGE_KEY = "theme";
const listeners = new Set<() => void>();
let activeThemeTransitions = 0;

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
  return () => {
    listeners.delete(onStoreChange);
  };
}

type ThemeToggleProps = {
  variant?: "nav" | "surface";
};

export default function ThemeToggle({ variant = "surface" }: ThemeToggleProps) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function applyTheme(next: Theme) {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the theme still switches for this page.
    }
    notify();
  }

  function handleToggle(event: MouseEvent<HTMLButtonElement>) {
    const next: Theme = getSnapshot() === "dark" ? "light" : "dark";
    const root = document.documentElement;
    const startViewTransition = (
      document as ViewTransitionDocument
    ).startViewTransition;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const canAnimatePseudoElement =
      typeof KeyframeEffect !== "undefined" &&
      "pseudoElement" in KeyframeEffect.prototype;

    if (
      typeof startViewTransition !== "function" ||
      reduceMotion ||
      !canAnimatePseudoElement
    ) {
      applyTheme(next);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.detail > 0 ? event.clientX : rect.left + rect.width / 2;
    const y = event.detail > 0 ? event.clientY : rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    activeThemeTransitions += 1;
    root.classList.add("theme-view-transition");
    const cleanup = () => {
      activeThemeTransitions -= 1;
      if (activeThemeTransitions === 0) {
        root.classList.remove("theme-view-transition");
      }
    };

    let transition: ReturnType<
      NonNullable<ViewTransitionDocument["startViewTransition"]>
    >;
    try {
      transition = startViewTransition.call(document, () => {
        applyTheme(next);
      });
    } catch {
      cleanup();
      applyTheme(next);
      return;
    }

    void transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 350,
            easing: "ease-out",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
    void transition.finished.finally(cleanup).catch(() => {});
  }

  const isDark = theme === "dark";
  const label =
    theme === null
      ? "Switch color theme"
      : isDark
        ? "Switch to light theme"
        : "Switch to dark theme";
  const toneClasses =
    variant === "nav"
      ? "site-nav-pill border-nav-border text-nav-muted hover:border-nav-text hover:text-nav-text"
      : "border-border text-muted hover:border-text hover:text-text";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className={`relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border p-0 transition-colors duration-150 ${toneClasses}`}
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="theme-icon theme-icon-sun pointer-events-none absolute inset-0 m-auto"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="theme-icon theme-icon-moon pointer-events-none absolute inset-0 m-auto"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>
  );
}
