"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PublishedRim } from "@/lib/catalog/query";
import { buildFilterOptions } from "@/lib/catalog/filter";
import { specLabel } from "@/components/catalog/RimCard";

type Mode = "search" | "color" | "lugs";

type HeroSearchProps = {
  rims: PublishedRim[];
};

export default function HeroSearch({ rims }: HeroSearchProps) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("search");
  const [query, setQuery] = useState("");

  if (rims.length === 0) return null;

  const { colors, finishes, lugs, brands, constructions, profiles } =
    buildFilterOptions(rims);
  const stats = [
    { label: "Rims", value: rims.length },
    { label: "Colors", value: colors.length },
    { label: "Finishes", value: finishes.length },
  ].filter((stat) => stat.value !== 0);

  const allModes: { id: Mode; label: string; available: boolean }[] = [
    { id: "search", label: "I know the Wheel", available: true },
    { id: "color", label: "Start with Color", available: colors.length > 0 },
    { id: "lugs", label: "Start with Lugs Number", available: lugs.length > 0 },
  ];
  const modes = allModes.filter((item) => item.available);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!query.trim()) {
      event.preventDefault();
      router.push("/catalog");
    }
  };

  const handleSurprise = () => {
    const categorySlugs = Array.from(
      new Set(rims.flatMap((rim) => rim.categories.map((category) => category.slug)))
    );
    const pools: { param: string; values: string[] }[] = [
      { param: "brand", values: brands },
      { param: "color", values: colors },
      { param: "finish", values: finishes },
      { param: "lugs", values: lugs },
      { param: "construction", values: constructions },
      { param: "profile", values: profiles },
      { param: "category", values: categorySlugs },
    ].filter((pool) => pool.values.length > 0);

    if (pools.length === 0) {
      router.push("/catalog#results");
      return;
    }

    const pool = pools[Math.floor(Math.random() * pools.length)];
    const value = pool.values[Math.floor(Math.random() * pool.values.length)];
    router.push(`/catalog?${pool.param}=${encodeURIComponent(value)}#results`);
  };

  const panelClass = (active: boolean) =>
    `col-start-1 row-start-1 ${active ? "visible" : "pointer-events-none invisible"}`;

  return (
    <div className="mt-8 mb-8">
      <div className="flex flex-wrap gap-2">
        <div role="group" aria-label="Search mode" className="flex flex-wrap gap-2">
          {modes.map(({ id, label }) => {
            const isActive = mode === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setMode(id)}
                className={`min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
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
        <button
          type="button"
          onClick={handleSurprise}
          className="min-h-[44px] rounded-full border border-border bg-surface px-4 text-sm font-medium text-muted transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:border-accent focus-visible:text-accent"
        >
          Surprise Me!
        </button>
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
              Search Rims by Name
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
              className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90 min-[480px]:min-h-[48px] min-[480px]:w-auto"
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
                  href={`/catalog?color=${encodeURIComponent(color)}#results`}
                  className="inline-flex min-h-[40px] items-center rounded-full border border-border bg-surface px-4 text-sm font-medium text-muted transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:border-accent focus-visible:text-accent"
                >
                  {color}
                </Link>
              ))}
            </div>
          </div>
        )}

        {lugs.length > 0 && (
          <div
            className={panelClass(mode === "lugs")}
            inert={mode !== "lugs" ? true : undefined}
            aria-hidden={mode === "lugs" ? undefined : true}
          >
            <div className="flex flex-wrap gap-2">
              {lugs.map((lug) => (
                <Link
                  key={lug}
                  href={`/catalog?lugs=${encodeURIComponent(lug)}#results`}
                  className="inline-flex min-h-[40px] items-center rounded-full border border-border bg-surface px-4 text-sm font-medium text-muted transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:border-accent focus-visible:text-accent"
                >
                  {specLabel(lug)}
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
