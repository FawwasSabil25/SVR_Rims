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

type FilterGroup = {
  key: keyof FilterState;
  label: string;
  options: string[];
};

function filterValueLabel(group: keyof FilterState, value: string) {
  return group === "lugs" || group === "construction" || group === "profile"
    ? specLabel(value)
    : value;
}

export default function Catalog({ rims, highlightSlug, heroPhoto }: CatalogProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<FilterState>({});
  const [showFilters, setShowFilters] = useState(false);
  const [openGroup, setOpenGroup] = useState<keyof FilterState | null>(null);
  const [optionSearch, setOptionSearch] = useState("");
  const filtersButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const groupHeaderRefs = useRef<Partial<Record<keyof FilterState, HTMLButtonElement | null>>>({});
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
  const resultCountLabel =
    filteredRims.length === 1 ? "1 rim" : `${filteredRims.length} rims`;

  const handleToggleFilter = (group: keyof FilterState, value: string) => {
    setSelected((prev) => {
      const current = prev[group] || [];
      const exists = current.includes(value);
      const next = exists ? current.filter((v) => v !== value) : [...current, value];
      return { ...prev, [group]: next.length ? next : undefined };
    });
  };

  const scrollToResults = () => {
    const results = document.getElementById("results");
    if (!results) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    results.scrollIntoView({
      block: "start",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  // Hero brand pills update the brand filter, mirror it in the URL, and land
  // the visitor on the All rims section. Filter controls inside the results
  // section stay put and never scroll.
  const handlePopularBrandClick = (brand: string) => {
    const current = selected.brand ?? [];
    const nextBrands = current.includes(brand)
      ? current.filter((value) => value !== brand)
      : [...current, brand];
    handleToggleFilter("brand", brand);

    const url = new URL(window.location.href);
    url.searchParams.delete("brand");
    if (nextBrands.includes(brand)) {
      url.searchParams.set("brand", brand);
    } else if (nextBrands.length > 0) {
      url.searchParams.set("brand", nextBrands[0]);
    }
    url.hash = "results";
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
    scrollToResults();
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

  const groups: FilterGroup[] = [
    { key: "brand", label: "Brand", options: filterOptions.brands },
    { key: "color", label: "Color", options: filterOptions.colors },
    { key: "finish", label: "Surface Finish", options: filterOptions.finishes },
    { key: "lugs", label: "Lugs Pattern", options: filterOptions.lugs },
    { key: "construction", label: "Rim Construction", options: filterOptions.constructions },
    { key: "profile", label: "Rim Profile", options: filterOptions.profiles },
    { key: "categories", label: "Categories", options: filterOptions.categories },
  ];

  const activeChips = groups.flatMap(({ key, label, options }) =>
    (selected[key] ?? [])
      .filter((value) => options.includes(value))
      .map((value) => ({
        key,
        groupLabel: label,
        value,
        displayLabel: filterValueLabel(key, value),
      })),
  );

  const toggleGroup = (key: keyof FilterState) => {
    setOpenGroup((prev) => (prev === key ? null : key));
    setOptionSearch("");
  };

  const clearAll = () => {
    handleClearAll();
    setOpenGroup(null);
    setOptionSearch("");
  };

  // Escape closes the open option popover first (returning focus to its header button),
  // then closes the mobile Filters panel and hands focus back to its button.
  useEffect(() => {
    if (!openGroup && !showFilters) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (openGroup) {
        const closingGroup = openGroup;
        setOpenGroup(null);
        setOptionSearch("");
        groupHeaderRefs.current[closingGroup]?.focus();
        return;
      }
      setShowFilters(false);
      filtersButtonRef.current?.focus();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [openGroup, showFilters]);

  // Slash focuses the catalog search unless the visitor is already typing in a field.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      searchInputRef.current?.focus();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Clicking outside the open group's header/popover closes it. Clicks on another
  // group header are handled by that header's toggle.
  useEffect(() => {
    if (!openGroup) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const wrapper = target.closest("[data-filter-group]");
      if (wrapper?.getAttribute("data-filter-group") === openGroup) return;
      setOpenGroup(null);
      setOptionSearch("");
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openGroup]);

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
              s e v e r e.  Rim Shop
            </p>
            <h1 className="text-[clamp(3.75rem,9vw,9.5rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.045em] text-text">
              STAY.
              <br />
              STYLED.
            </h1>
            <p className="mt-6 max-w-[540px] text-[17px] leading-relaxed text-muted">
              One collection. Countless ways to build.{" "}
              <span className="font-semibold text-text">
                {rims.length} {rims.length === 1 ? "rim" : "rims"}
              </span>{" "}
              across different brands, finishes, colors, and styles.
              <br/> 
              Know what you&apos;re looking for? Search by name or brand, or explore with the filters below.
              <br/>
              Search what you want. Filter what you need.
            </p>

            {/* Popular brand shortcuts */}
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
                      onClick={() => handlePopularBrandClick(brand)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-[44px] items-center rounded-full border px-3.5 text-xs transition-colors duration-150 ${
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
        <HeroBackdrop photo={heroPhoto} />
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

      {/* Sticky search toolbar: one compact row that stays directly under the fixed
          nav while the catalog scrolls. Popovers sit above it (z-30 vs z-20). */}
      <div className="catalog-toolbar mb-4 flex items-center gap-2 rounded-full border border-border/60 bg-bg/95 p-1 backdrop-blur-md">
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-border bg-surface py-0.5 pl-4 pr-0.5 transition-colors duration-150 focus-within:border-muted/50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-(--focus)"
        >
          <label htmlFor="search" className="sr-only">
            Search rims by name or brand
          </label>
          <input
            ref={searchInputRef}
            id="search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && search.length > 0) {
                e.preventDefault();
                e.stopPropagation();
                setSearch("");
              }
            }}
            placeholder="Search by wheel name or brand..."
            className="min-h-[44px] min-w-0 flex-1 bg-transparent py-2 text-base text-text outline-none placeholder:text-muted focus-visible:outline-none"
          />
          <button
            type="submit"
            className="hidden min-h-[44px] shrink-0 items-center rounded-full bg-text px-5 text-sm font-semibold text-bg transition-opacity duration-150 hover:opacity-90 sm:inline-flex"
          >
            Search
          </button>
        </form>
        <p
          aria-live="polite"
          className="hidden shrink-0 whitespace-nowrap text-sm text-muted sm:block"
        >
          {resultCountLabel}
        </p>
        <button
          ref={filtersButtonRef}
          type="button"
          onClick={() => setShowFilters((open) => !open)}
          aria-expanded={showFilters}
          aria-controls="filter-panel"
          className="min-h-[44px] shrink-0 rounded-full border border-border bg-surface px-4 text-sm font-medium text-text transition-colors duration-150 hover:border-muted/40 md:hidden"
        >
          Filters ({activeFilterCount})
        </button>
      </div>

      {/* Results section (P7): heading row with the count and the mobile Filters button;
          then the compact filter panel; then the grid. `id="results"` stays the skip link
          target and keeps its scroll offset. */}
      <section id="results" tabIndex={-1} className="catalog-results-anchor min-h-[200px]">
        <div className="mb-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="display-heading text-xl tracking-tight text-text md:text-2xl">All rims</h2>
          <p aria-live="polite" className="text-sm text-muted sm:hidden">
            {resultCountLabel}
          </p>
        </div>

        {/* Compact filter panel: active chips on top, then collapsible checkbox groups. */}
        <div
          id="filter-panel"
          className={`${showFilters ? "block" : "hidden"} mb-4 rounded-xl border border-border bg-surface p-3 md:mb-6 md:block md:p-4`}
        >
          <div className="flex min-h-[32px] items-center justify-between gap-3">
            <h3 className="text-sm font-semibold tracking-tight text-text">Filters</h3>
            <button
              type="button"
              onClick={clearAll}
              disabled={!hasActiveFilters}
              className="inline-flex min-h-[44px] items-center rounded-md px-2 text-xs font-semibold text-accent transition-colors duration-150 hover:bg-accent-surface disabled:cursor-not-allowed disabled:text-muted disabled:opacity-60"
            >
              Clear all
            </button>
          </div>

          {activeChips.length > 0 && (
            <ul aria-label="Active filters" className="mt-1.5 flex flex-wrap gap-1.5">
              {activeChips.map(({ key, groupLabel, value, displayLabel }) => (
                <li
                  key={`${key}-${value}`}
                  className="inline-flex max-w-full items-center gap-0.5 rounded-full border border-accent bg-accent-surface py-0.5 pl-2.5 pr-0.5 text-xs font-medium text-accent"
                >
                  <span className="truncate">
                    {groupLabel}: {displayLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleFilter(key, value)}
                    aria-label={`Remove ${groupLabel}: ${displayLabel}`}
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150 hover:bg-accent hover:text-accent-text"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="12"
                      height="12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-2 grid grid-cols-1 gap-x-6 border-t border-border/40 pt-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {groups.map(({ key, label, options }) => {
              if (options.length === 0) return null;

              const selectedValues = selected[key] ?? [];
              const activeCount = selectedValues.length;
              const open = openGroup === key;
              const headerId = `filter-group-${key}-header`;
              const panelId = `filter-group-${key}-panel`;
              const searchable = options.length > 10;
              const normalizedQuery = searchable ? optionSearch.trim().toLowerCase() : "";
              const sortedOptions = [
                ...options.filter((opt) => selectedValues.includes(opt)),
                ...options.filter((opt) => !selectedValues.includes(opt)),
              ];
              const visibleOptions = normalizedQuery
                ? sortedOptions.filter((opt) =>
                    filterValueLabel(key, opt).toLowerCase().includes(normalizedQuery),
                  )
                : sortedOptions;

              return (
                <div
                  key={key}
                  data-filter-group={key}
                  className="relative border-b border-border/30 last:border-b-0 sm:border-b-0"
                >
                  <button
                    type="button"
                    id={headerId}
                    ref={(el) => {
                      groupHeaderRefs.current[key] = el;
                    }}
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => toggleGroup(key)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md px-0.5 py-1.5 text-left transition-colors duration-150 hover:bg-bg"
                  >
                    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                        {label}
                      </span>
                      <span className="font-mono text-[11px] text-muted">{options.length}</span>
                      {activeCount > 0 && (
                        <span className="rounded-full border border-accent bg-accent-surface px-1.5 py-0.5 font-mono text-[10px] leading-none text-accent">
                          {activeCount} {activeCount === 1 ? "filter" : "filters"}
                        </span>
                      )}
                    </span>
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className={`size-4 shrink-0 text-muted transition-transform duration-150 motion-reduce:transition-none ${
                        open ? "rotate-180" : ""
                      }`}
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  <div
                    id={panelId}
                    role="group"
                    aria-labelledby={headerId}
                    hidden={!open}
                    className="absolute left-0 top-full z-30 mt-1 w-full rounded-lg border border-border bg-surface p-2 shadow-[0_14px_30px_-12px_color-mix(in_srgb,var(--text)_35%,transparent)]"
                  >
                    {open && (
                      <>
                        {searchable && (
                          <div className="mb-2">
                            <label htmlFor={`filter-search-${key}`} className="sr-only">
                              Search {label} options
                            </label>
                            <input
                              id={`filter-search-${key}`}
                              type="search"
                              value={optionSearch}
                              onChange={(event) => setOptionSearch(event.target.value)}
                              placeholder={`Search ${label.toLowerCase()}...`}
                              autoComplete="off"
                              className="min-h-[44px] w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-[13px] text-text placeholder:text-muted"
                            />
                          </div>
                        )}
                        <div className="filter-options-scroll max-h-[260px] overflow-y-auto overscroll-contain pr-1">
                          {visibleOptions.length === 0 ? (
                            <p className="px-1 py-2 text-[13px] text-muted">No results</p>
                          ) : (
                            <div className="flex flex-col">
                              {visibleOptions.map((opt) => {
                                const checked = selectedValues.includes(opt);
                                return (
                                  <label
                                    key={opt}
                                    className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded px-0.5 py-1.5 text-[13px] leading-tight text-text transition-colors duration-150 hover:bg-bg"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => handleToggleFilter(key, opt)}
                                      className="size-4 shrink-0 cursor-pointer accent-accent"
                                    />
                                    <span className={checked ? "font-medium text-accent" : undefined}>
                                      {filterValueLabel(key, opt)}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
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
              onClick={clearAll}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-accent px-4 py-2 font-medium text-accent-text transition-colors duration-150 hover:bg-accent/90"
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
