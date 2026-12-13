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
  priority?: boolean;
  highlighted?: boolean;
};

export default function RimCard({ rim, priority = false, highlighted = false }: RimCardProps) {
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
      className={`relative overflow-hidden rounded-xl border bg-[#1A1C20] transition-colors duration-150 ${
        highlighted
          ? "border-[#FF7A1A] bg-[#202329] ring-2 ring-[#FF7A1A]"
          : "border-[#2A2D33] hover:border-[#3A3D43]"
      }`}
    >
      {/* Thumbnail - square aspect ratio */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#111214]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={rim.thumbUrl}
          alt={rim.name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      {/* Card content */}
      <div className="flex flex-col gap-3 p-4">
        {/* Wheel Name */}
        <h3 className="text-lg font-semibold text-[#F2F3F5]">{rim.name}</h3>

        {/* Brand */}
        {rim.brand && (
          <p className="text-sm text-[#9AA0AA]">{rim.brand}</p>
        )}

        {/* Spec line - only show known values */}
        {rim.color || rim.finish || rim.lugs || rim.construction || rim.profile ? (
          <p className="text-sm text-[#9AA0AA]">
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
          <div className="flex flex-wrap gap-2">
            {rim.buildTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full border border-[#2A2D33] bg-[#1A1C20] px-2.5 py-0.5 text-xs text-[#9AA0AA]"
              >
                {tag}
              </span>
            ))}
            {rim.styleTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full border border-[#2A2D33] bg-[#1A1C20] px-2.5 py-0.5 text-xs text-[#9AA0AA]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Copy Asset ID button - always visible in same place */}
        <div className="mt-1">
          <button
            type="button"
            onClick={handleCopy}
            className={`flex w-full items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold transition-colors duration-150 min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A1A] ${
              copied
                ? "bg-[#1A1C20] border border-[#FF7A1A] text-[#FF7A1A]"
                : "bg-[#FF7A1A] text-[#111214] hover:bg-[#e66b15]"
            }`}
          >
            {copied ? "Copied" : "Copy Asset ID"}
          </button>

          {copyError && (
            <div className="mt-2 flex flex-col gap-2">
              <p className="text-xs text-[#FF7A1A]">{copyError}</p>
              <input
                ref={inputRef}
                type="text"
                readOnly
                value={rim.assetId}
                className="w-full min-h-[44px] rounded-md border border-[#2A2D33] bg-[#111214] px-3 py-2 text-sm text-[#F2F3F5] focus:border-[#FF7A1A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A1A]"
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
