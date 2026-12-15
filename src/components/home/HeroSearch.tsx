"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PublishedRim } from "@/lib/catalog/query";
import { buildFilterOptions } from "@/lib/catalog/filter";

type Mode = "search" | "color" | "finish";

type HeroSearchProps = {
  rims: PublishedRim[];
};

export default function HeroSearch({ rims }: HeroSearchProps) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("search");
  const [query, setQuery] = useState("");

  if (rims.length === 0) return null;

  const { colors, finishes } = buildFilterOptions(rims);
  const stats = [
    { label: "Rims", value: rims.length },
    { label: "Colors", value: colors.length },
    { label: "Finishes", value: finishes.length },
  ].filter((stat) => stat.value !== 0);

  const allModes: { id: Mode; label: string; available: boolean }[] = [
    { id: "search", label: "I know the wheel", available: true },
    { id: "color", label: "Start with color", available: colors.length > 0 },
    { id: "finish", label: "Start with finish", available: finishes.length > 0 },
  ];
  const modes = allModes.filter((item) => item.available);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!query.trim()) {
      event.preventDefault();
      router.push("/catalog");
    }
  };

  const panelClass = (active: boolean) =>
    `col-start-1 row-start-1 ${active ? "visible" : "pointer-events-none invisible"}`;

  return (
    <div className="mt-8 mb-8">
      <div role="group" aria-label="Search mode" className="flex flex-wrap gap-2">
        {modes.map(({ id, label }) => {
          const isActive = mode === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setMode(id)}
              className={`min-h-[40px] rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? "border-accent bg-accent-surface text-accent"
                  : "border-border bg-surface text-muted hover:border-muted/40 hover:text-text"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid">
        <div
          className={panelClass(mode === "search")}
          inert={mode !== "search" ? true : undefined}
          aria-hidden={mode === "search" ? undefined : true}
        >
          <form
            role="search"
            aria-label="Search rims"
            action="/catalog"
            method="get"
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 min-[480px]:flex-row min-[480px]:items-center"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search rims by name
            </label>
            <input
              id="hero-search"
              name="q"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Type a rim name"
              className="min-h-[48px] w-full min-w-0 flex-1 rounded-full border border-border bg-surface px-4 text-base text-text placeholder:text-muted transition-colors duration-150 hover:border-muted/40 focus-visible:border-accent min-[480px]:w-auto"
            />
            <button
              type="submit"
              className="inline-flex min-h-[40px] w-full shrink-0 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90 min-[480px]:min-h-[48px] min-[480px]:w-auto"
            >
              Search
            </button>
          </form>
        </div>

        {colors.length > 0 && (
          <div
            className={panelClass(mode === "color")}
            inert={mode !== "color" ? true : undefined}
            aria-hidden={mode === "color" ? undefined : true}
          >
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => (
                <Link
                  key={color}
                  href={`/catalog?color=${encodeURIComponent(color)}`}
                  className="inline-flex min-h-[40px] items-center rounded-full border border-border bg-surface px-4 text-sm font-medium text-muted transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:border-accent focus-visible:text-accent"
                >
                  {color}
                </Link>
              ))}
            </div>
          </div>
        )}

        {finishes.length > 0 && (
          <div
            className={panelClass(mode === "finish")}
            inert={mode !== "finish" ? true : undefined}
            aria-hidden={mode === "finish" ? undefined : true}
          >
            <div className="flex flex-wrap gap-2">
              {finishes.map((finish) => (
                <Link
                  key={finish}
                  href={`/catalog?finish=${encodeURIComponent(finish)}`}
                  className="inline-flex min-h-[40px] items-center rounded-full border border-border bg-surface px-4 text-sm font-medium text-muted transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:border-accent focus-visible:text-accent"
                >
                  {finish}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
        {stats.map(({ label, value }) => (
          <div key={label} className="flex items-baseline gap-1.5">
            <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              {label}
            </dt>
            <dd className="text-sm font-semibold text-text">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
