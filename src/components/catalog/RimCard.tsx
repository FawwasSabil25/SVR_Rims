"use client";

import { useState, useRef, useEffect } from "react";
import { PublishedRim } from "@/lib/catalog/query";

// Label mapping for enum snake_case values to display text
// Exported for use in Catalog.tsx and other catalog components
export const RIM_SPEC_LABELS: Record<string, string> = {
  // Lugs
  "4_lugs": "4 Lugs",
  "5_lugs": "5 Lugs",
  "6_lugs": "6 Lugs",
  centerlocks: "Centerlocks",
  // Construction
  monoblock: "Monoblock",
  "2_piece": "2-Piece",
  "3_piece": "3-Piece",
  // Profile
  flat: "Flat",
  dish: "Dish",
  deep_dish: "Deep Dish",
};

// Helper: return label for spec value, or raw value if not found
export function specLabel(value: string | null): string {
  return (value && RIM_SPEC_LABELS[value]) || value || "";
}

type RimCardProps = {
  rim: PublishedRim;
  highlighted?: boolean;
};

export default function RimCard({ rim, highlighted = false }: RimCardProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleCopy = async () => {
    // Reset any existing timer
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }

    // Clear error to allow retry
    setCopyError(null);

    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard not available");
      }
      await navigator.clipboard.writeText(rim.assetId);
      setCopied(true);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopyError("Couldn't copy automatically. Select the ID below and copy it manually.");
    }
  };

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Focus and select input when error appears
  useEffect(() => {
    if (copyError && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [copyError]);

  return (
    <div
      id={`rim-${rim.slug}`}
      className={`group relative flex flex-col border-t border-l border-border transition-colors duration-150 ${
        highlighted
          ? "bg-[color-mix(in_srgb,var(--surface),var(--text)_5%)]"
          : "bg-surface"
      }`}
    >
      {/* Cell edge overlay. Decoration only: it never catches the pointer, and it carries a
          z-index so it paints above the thumbnail and the neighbouring borders.
          Hover: it sits 1px outside the cell, exactly on the four shared hairlines, so the
          cell's edge simply lightens and no second line appears.
          Highlight: a 2px ring inside the cell, so the grid frame's overflow-hidden and
          rounded corners can never cut it. No pulse, no flash. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute z-10 transition-colors duration-150 ${
          highlighted
            ? "inset-0 border-2 border-accent"
            : "-inset-px border border-transparent group-hover:border-muted/40"
        }`}
      />
      {/* Thumbnail: the square box keeps the cell's footprint, and the photo is inset by a
          12px gutter so the wheel reads smaller. The box is a fixed 1:1 aspect ratio, so
          nothing shifts while the image loads. */}
      <div className="aspect-square w-full bg-surface p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={rim.thumbUrl}
          alt={rim.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Cell content: the copy button is pushed to the bottom so a row's buttons line up */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        {/* Wheel Name */}
        <h3 className="line-clamp-2 break-words text-base font-semibold text-text">{rim.name}</h3>

        {/* Brand */}
        {rim.brand && (
          <p className="text-[13px] text-muted">{rim.brand}</p>
        )}

        {/* Spec line - only show known values */}
        {rim.color || rim.finish || rim.lugs || rim.construction || rim.profile ? (
          <p className="text-[13px] text-muted">
            {[
              rim.color && `Color: ${rim.color}`,
              rim.finish && `Finish: ${rim.finish}`,
              rim.lugs && specLabel(rim.lugs),
              rim.construction && specLabel(rim.construction),
              rim.profile && specLabel(rim.profile),
            ]
              .filter(Boolean)
              .join(" / ")}
          </p>
        ) : null}

        {/* Tag chips - only show if any exist */}
        {(rim.buildTags.length > 0 || rim.styleTags.length > 0) && (
          <div className="flex flex-wrap gap-1.5">
            {rim.buildTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full border border-border bg-surface px-2 py-0.5 text-xs text-muted"
              >
                {tag}
              </span>
            ))}
            {rim.styleTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full border border-border bg-surface px-2 py-0.5 text-xs text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Copy Asset ID button - always visible in same place */}
        <div className="mt-auto pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className={`flex min-h-[44px] w-full items-center justify-center rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ${
              copied
                ? "border-accent bg-surface text-accent"
                : "border-transparent bg-accent text-accent-text hover:bg-accent/90"
            }`}
          >
            {copied ? "Copied" : "Copy Asset ID"}
          </button>

          {copyError && (
            <div className="mt-2 flex flex-col gap-2">
              <p className="text-xs text-accent">{copyError}</p>
              <input
                ref={inputRef}
                type="text"
                readOnly
                value={rim.assetId}
                className="w-full min-h-[44px] rounded-md border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent"
              />
            </div>
          )}
        </div>
      </div>

      {/* Live region for screen readers - always rendered inside root element */}
      <div className="sr-only" aria-live="polite">
        {copied
          ? "Asset ID copied"
          : copyError
          ? copyError
          : ""}
      </div>
    </div>
  );
}
