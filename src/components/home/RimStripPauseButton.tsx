"use client";

import { useState, type MouseEvent } from "react";

export default function RimStripPauseButton() {
  const [paused, setPaused] = useState(false);

  function togglePaused(event: MouseEvent<HTMLButtonElement>) {
    const next = !paused;
    const strip = event.currentTarget.closest<HTMLElement>("[data-rim-strip]");
    strip?.setAttribute("data-paused", String(next));
    setPaused(next);
  }

  return (
    <button
      type="button"
      onClick={togglePaused}
      aria-label={paused ? "Play scrolling rim names" : "Pause scrolling rim names"}
      className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-border px-4 text-sm font-semibold text-text transition-colors duration-150 hover:border-muted/40 motion-reduce:hidden"
    >
      {paused ? "Play" : "Pause"}
    </button>
  );
}
