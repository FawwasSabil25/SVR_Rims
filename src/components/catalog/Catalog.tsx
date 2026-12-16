"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { PublishedRim } from "@/lib/catalog/query";
import { matchesSearch, matchesFilters, buildFilterOptions, FilterState } from "@/lib/catalog/filter";
import RimCard, { specLabel } from "./RimCard";
import SiteNav from "./SiteNav";
import StatsRow from "./StatsRow";
import HeroBackdrop, { HERO_STYLE, type ResolvedHeroPhotos } from "@/components/HeroBackdrop";

type CatalogProps = {
  rims: PublishedRim[];
  highlightSlug?: string;
  heroPhoto: ResolvedHeroPhotos;
};

export default function Catalog({ rims, highlightSlug, heroPhoto }: CatalogProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<FilterState>({});
  const [showFilters, setShowFilters] = useState(false);
  const filtersButtonRef = useRef<HTMLButtonElement>(null);
  const didReadUrlRef = useRef(false);

  const filterOptions = buildFilterOptions(rims);

  // Round rim layers: every published rim, in three looping layers. One layer repeats
  // the list until it is wider than the widest screen (16 items x 96px > 1400px), then
  // the layer is doubled so the -50% loop has no seam. Each layer starts at a different
  // rim so the three do not look identical.
  const marqueeRepeat = rims.length > 0 ? Math.max(1, Math.ceil(16 / rims.length)) : 0;
  const marqueeBase = Array.from({ length: marqueeRepeat }, () => rims).flat();
  const marqueeLayers = [0, 1, 2].map((layer) => {
    const offset = Math.floor((marqueeBase.length * layer) / 3);
    return [...marqueeBase.slice(offset), ...marqueeBase.slice(0, offset)];
  });

  const brandCounts = new Map<string, number>();
  for (const rim of rims) {
    if (rim.brand) brandCounts.set(rim.brand, (brandCounts.get(rim.brand) ?? 0) + 1);
  }
  const popularBrands = Array.from(brandCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([brand]) => brand);
  const hasAnyFilter = Object.values(selected).some((v) => v && v.length > 0);
  const hasSearch = search.trim().length > 0;
  const hasActiveFilters = hasAnyFilter || hasSearch;

  // n for the Filters button: the number of selected values across every group.
  // Search text is not a filter value and is not counted.
  const activeFilterCount = Object.values(selected).reduce<number>(
    (count, values) => count + (values?.length ?? 0),
    0,
  );

  const filteredRims = rims.filter((rim) => {
    if (!matchesSearch(rim, search)) return false;
    if (!matchesFilters(rim, selected)) return false;
    return true;
  });

  const handleToggleFilter = (group: keyof FilterState, value: string) => {
    setSelected((prev) => {
      const current = prev[group] || [];
      const exists = current.includes(value);
      const next = exists ? current.filter((v) => v !== value) : [...current, value];
      return { ...prev, [group]: next.length ? next : undefined };
    });
  };

  const handleClearAll = () => {
    setSearch("");
    setSelected({});
  };

  // Scroll to highlighted card on mount
  useEffect(() => {
    if (highlightSlug) {
      const el = document.getElementById(`rim-${highlightSlug}`);
      if (el) {
        el.scrollIntoView({ block: "center", behavior: "auto" });
      }
    }
  }, [highlightSlug]);

  // One-way handoff from the hero: read q and filter params from the URL once on mount,
  // apply valid values to the existing state, then clean the URL. Reading happens in
  // an effect so /catalog stays static and the first render matches the server.
  useEffect(() => {
    if (didReadUrlRef.current) return;
    didReadUrlRef.current = true;

    if (highlightSlug) return;
    if (window.location.pathname !== "/catalog") return;

    const params = new URLSearchParams(window.location.search);
    const hasParams =
      params.has("q") ||
      params.has("brand") ||
      params.has("color") ||
      params.has("finish") ||
      params.has("lugs") ||
      params.has("construction") ||
      params.has("profile") ||
      params.has("category");
    if (!hasParams) return;

    const q = params.get("q");
    const brand = params.get("brand");
    const color = params.get("color");
    const finish = params.get("finish");
    const lugs = params.get("lugs");
    const construction = params.get("construction");
    const profile = params.get("profile");
    const categorySlug = params.get("category");
    const options = buildFilterOptions(rims);

    const url = new URL(window.location.href);
    url.searchParams.delete("q");
    url.searchParams.delete("brand");
    url.searchParams.delete("color");
    url.searchParams.delete("finish");
    url.searchParams.delete("lugs");
    url.searchParams.delete("construction");
    url.searchParams.delete("profile");
    url.searchParams.delete("category");

    const nextSelected: FilterState = {};
    if (brand && options.brands.includes(brand)) nextSelected.brand = [brand];
    if (color && options.colors.includes(color)) nextSelected.color = [color];
    if (finish && options.finishes.includes(finish)) nextSelected.finish = [finish];
    if (lugs && options.lugs.includes(lugs)) nextSelected.lugs = [lugs];
    if (construction && options.constructions.includes(construction)) {
      nextSelected.construction = [construction];
    }
    if (profile && options.profiles.includes(profile)) nextSelected.profile = [profile];
    if (categorySlug) {
      const match = rims
        .flatMap((rim) => rim.categories)
        .find((category) => category.slug === categorySlug);
      if (match && options.categories.includes(match.name)) {
        nextSelected.categories = [match.name];
      }
    }

    // Defer the state writes out of the effect body, then clean the URL.
    queueMicrotask(() => {
      if (q && q.trim()) setSearch(q);
      if (Object.keys(nextSelected).length > 0) {
        setSelected(nextSelected);
      }
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    });
  }, [highlightSlug, rims]);

  // Escape closes the open Filters panel and hands focus back to the button that opened it.
  useEffect(() => {
    if (!showFilters) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setShowFilters(false);
      filtersButtonRef.current?.focus();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showFilters]);

  // Groups dengan opsi langsung dari filterOptions
  const groups: { key: keyof FilterState; label: string; options: string[] }[] = [
    { key: "brand", label: "Brand", options: filterOptions.brands },
    { key: "color", label: "Color", options: filterOptions.colors },
    { key: "finish", label: "Surface Finish", options: filterOptions.finishes },
    { key: "lugs", label: "Lugs Pattern", options: filterOptions.lugs },
    { key: "construction", label: "Rim Construction", options: filterOptions.constructions },
    { key: "profile", label: "Rim Profile", options: filterOptions.profiles },
    { key: "categories", label: "Categories", options: filterOptions.categories },
  ];

  const renderChip = (group: keyof FilterState, value: string) => {
    const isActive = !!selected[group]?.includes(value);
    const label = group === "lugs" || group === "construction" || group === "profile" ? specLabel(value) : value;
    return (
      <button
        key={value}
        type="button"
        onClick={() => handleToggleFilter(group, value)}
        aria-pressed={isActive}
        className={`min-h-[40px] rounded-full border px-3 py-2 text-sm font-medium transition-colors duration-150 ${
          isActive
            ? "border-accent bg-accent-surface text-accent"
            : "border-border bg-bg text-muted hover:border-muted/40 hover:text-text"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="w-full px-6 pt-24 pb-12 md:px-10">
      {/* Skip link */}
      <a
        href="#results"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 rounded-md bg-accent px-3 py-2 text-accent-text"
      >
        Skip to results
      </a>

      <header
        className="catalog-bleed page-hero mb-10 md:mb-12"
        style={HERO_STYLE}
      >
        <div className="page-hero-content">
          <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
            <ol className="flex items-center gap-2">
              <li>Home</li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-text">
                Catalog
              </li>
            </ol>
          </nav>

          <div className="mt-8 md:mt-12">
            <p className="mb-4 text-[clamp(1.5rem,2.4vw,2.5rem)] font-bold uppercase leading-none tracking-[-0.01em] text-accent md:mb-6">
              Define your vision
            </p>
            <h1 className="text-[clamp(3.75rem,9vw,9.5rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.045em] text-text">
              STAY.
              <br />
              OBSESSED.
            </h1>
            <p className="mt-6 max-w-[540px] text-[17px] leading-relaxed text-muted">
              The whole collection on one page:{" "}
              <span className="font-semibold text-text">
                {rims.length} {rims.length === 1 ? "rim" : "rims"}
              </span>{" "}
              across brands, colors, finishes, and styles. Search by wheel name or brand, or
              pick a filter below and the list narrows to what it came with.
            </p>

            {/* Search box */}
            <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              Search the library
            </p>
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="mt-3 flex items-center gap-2 rounded-full border border-border bg-surface py-1.5 pl-5 pr-1.5 transition-colors duration-150 focus-within:border-muted/50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-(--focus)"
            >
              <label htmlFor="search" className="sr-only">
                Search rims by name or brand
              </label>
              <input
                id="search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by wheel name or brand..."
                className="min-w-0 flex-1 bg-transparent py-2 text-base text-text outline-none placeholder:text-muted focus-visible:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-text px-6 text-sm font-semibold text-bg transition-opacity duration-150 hover:opacity-90"
              >
                Search
              </button>
            </form>

            {popularBrands.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                  Popular
                </span>
                {popularBrands.map((brand) => {
                  const isActive = !!selected.brand?.includes(brand);
                  return (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => handleToggleFilter("brand", brand)}
                      aria-pressed={isActive}
                      className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors duration-150 ${
                        isActive
                          ? "border-accent bg-accent-surface text-accent"
                          : "border-border bg-surface text-muted hover:border-muted/40 hover:text-text"
                      }`}
                    >
                      {brand}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <HeroBackdrop photo={heroPhoto} sizes="(min-width: 1100px) 57vw, 100vw" />
      </header>

      {/* Fixed, so the bar floats at the top while the search stays the first interactive element after the skip link (P3). Its width matches the content gutters (24px, 40px) so the two line up edge to edge. */}
      <SiteNav
        rimCount={rims.length}
        brandCount={filterOptions.brands.length}
        current="catalog"
      />

      {/* Key numbers from the full list (P4). A zero count is not shown.
          Stats row and round rim layers (P5) share one full-bleed band: every rim,
          three looping rows, thumbnails only. The name appears on hover or keyboard
          focus, the hovered rim grows slightly, and the row pauses while hovered.
          Rows 2 and 3 and every duplicated copy are hidden from assistive tech so
          the links are announced once. */}
      {marqueeBase.length > 0 && (
        <div className="catalog-bleed mb-8 flex flex-col gap-4 bg-band px-[calc((100vw_-_100%)/2)] py-8">
          <StatsRow rims={rims} className="mb-4" />
          {marqueeLayers.map((layer, layerIndex) => {
            const isExposedLayer = layerIndex === 0;
            const doubled = [...layer, ...layer];

            return (
              <div
                key={layerIndex}
                className="catalog-bleed overflow-hidden py-2"
                aria-hidden={isExposedLayer ? undefined : true}
              >
                <ul
                  className={`flex w-max catalog-marquee ${
                    layerIndex % 2 === 0 ? "catalog-marquee-right" : "catalog-marquee-left"
                  }`}
                  style={{ animationDuration: `${Math.round((layer.length * 96) / 40)}s` }}
                >
                  {doubled.map((rim, index) => {
                    const isDuplicateCopy = index >= layer.length;
                    const isHiddenLink = !isExposedLayer || isDuplicateCopy;
                    const isEager = isExposedLayer && !isDuplicateCopy && index < 4;

                    return (
                      <li key={`${rim.id}-${index}`} className="pr-4">
                        <Link
                          href={`/rims/${rim.slug}`}
                          tabIndex={isHiddenLink ? -1 : undefined}
                          aria-hidden={isHiddenLink || undefined}
                          className="group relative flex w-20 items-center justify-center"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={rim.thumbUrl}
                            alt={isHiddenLink ? "" : rim.name}
                            width={80}
                            height={80}
                            loading={isEager ? "eager" : "lazy"}
                            decoding="async"
                            className="h-20 w-20 rounded-full border border-border object-cover transition-transform duration-150 group-hover:scale-110 group-focus-visible:scale-110"
                          />
                          {/* Name only on hover or keyboard focus; overlays the circle so
                              the rows keep no reserved space. */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-1 left-1/2 max-w-[7rem] -translate-x-1/2 truncate rounded-full border border-border bg-surface-on-band px-2 py-0.5 text-[11px] text-text opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                          >
                            {rim.name}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {/* Results section (P7): heading row with the count, Clear all, and the one Filters
          button; then the panel of chip groups; then the grid. `id="results"` stays the
          skip link target and keeps its scroll offset. */}
      <section id="results" tabIndex={-1} className="min-h-[200px] scroll-mt-24">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="display-heading text-xl tracking-tight text-text md:text-2xl">All rims</h2>
            <p aria-live="polite" className="text-sm text-muted">
              {filteredRims.length === 1 ? "1 rim" : `${filteredRims.length} rims`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearAll}
                className="min-h-[44px] rounded-lg border border-border px-4 py-2 text-muted transition-colors duration-150 hover:border-muted/40 hover:bg-surface hover:text-text"
              >
                Clear all
              </button>
            )}

            {/* One Filters button at every screen size. The panel starts closed everywhere. */}
            <button
              ref={filtersButtonRef}
              type="button"
              onClick={() => setShowFilters((open) => !open)}
              aria-expanded={showFilters}
              aria-controls="filter-panel"
              className="min-h-[44px] rounded-lg border border-border bg-surface px-4 py-2 font-medium text-text transition-colors duration-150 hover:border-muted/40"
            >
              Filters ({activeFilterCount})
            </button>
          </div>
        </div>

        {/* Filter panel: the existing chip groups, unchanged. */}
        <div id="filter-panel" className={`${showFilters ? "block" : "hidden"} mb-6 rounded-xl border border-border bg-surface p-4`}>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {groups.map(({ key, label, options }) => {
              if (options.length === 0) return null;

              return (
                <fieldset key={key} className="border-none p-0 m-0">
                  <legend className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">
                    {label}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {options.map((opt) => renderChip(key, opt))}
                  </div>
                </fieldset>
              );
            })}
          </div>
        </div>

        {/* Empty state: no published rims */}
        {rims.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-lg text-muted">No rims published yet.</p>
          </div>
        )}

        {/* Empty state: no results */}
        {rims.length > 0 && filteredRims.length === 0 && (
          <div className="py-12 text-center">
            <p className="mb-4 text-lg text-muted">No rims match your search or filters.</p>
            <button
              type="button"
              onClick={handleClearAll}
              className="rounded-lg bg-accent px-4 py-2 font-medium text-accent-text transition-colors duration-150 hover:bg-accent/90"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results grid. Cells share 1px hairlines: each cell draws its own top and left
            border, and the grid is pulled 1px up and left so its outermost lines land exactly
            on the frame's own border instead of beside it. With no gaps and no filler cells,
            the empty slots of an incomplete last row stay plain. */}
        {filteredRims.length > 0 && (
          <div className="overflow-clip rounded-xl border border-border [overflow-clip-margin:1px]">
            <div className="-ml-px -mt-px grid grid-cols-2 min-[768px]:grid-cols-3 min-[1100px]:grid-cols-4 min-[1400px]:grid-cols-6">
              {filteredRims.map((rim) => (
                <RimCard
                  key={rim.id}
                  rim={rim}
                  highlighted={rim.slug === highlightSlug}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
