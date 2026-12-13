"use client";

import { useState, useEffect } from "react";
import { PublishedRim } from "@/lib/catalog/query";
import { matchesSearch, matchesFilters, buildFilterOptions, FilterState } from "@/lib/catalog/filter";
import RimCard, { specLabel } from "./RimCard";

type CatalogProps = {
  rims: PublishedRim[];
  highlightSlug?: string;
};

export default function Catalog({ rims, highlightSlug }: CatalogProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<FilterState>({});
  const [showFilters, setShowFilters] = useState(false);

  const filterOptions = buildFilterOptions(rims);
  const hasAnyFilter = Object.values(selected).some((v) => v && v.length > 0);
  const hasSearch = search.trim().length > 0;
  const hasActiveFilters = hasAnyFilter || hasSearch;

  // Hitung jumlah filter aktif untuk tombol mobile
  const activeFilterCount = Object.entries(selected).reduce((acc, [key, values]) => {
    if (values && values.length > 0) {
      return acc + values.length;
    }
    return acc;
  }, 0);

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

  // Groups dengan opsi langsung dari filterOptions
  const groups: { key: keyof FilterState; label: string; options: string[] }[] = [
    { key: "brand", label: "Brand", options: filterOptions.brands },
    { key: "color", label: "Color", options: filterOptions.colors },
    { key: "finish", label: "Surface Finish", options: filterOptions.finishes },
    { key: "lugs", label: "Lugs Pattern", options: filterOptions.lugs },
    { key: "construction", label: "Rim Construction", options: filterOptions.constructions },
    { key: "profile", label: "Rim Profile", options: filterOptions.profiles },
    { key: "buildTags", label: "Build tags", options: filterOptions.buildTags },
    { key: "styleTags", label: "Style tags", options: filterOptions.styleTags },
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
        className={`min-h-[40px] px-3 py-2 rounded-full text-sm font-medium transition-colors duration-150 border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A1A] ${
          isActive
            ? "border-[#FF7A1A] text-[#FF7A1A] bg-[#FF7A1A]/10"
            : "border-[#2A2D33] text-[#9AA0AA] bg-[#1A1C20] hover:border-[#3A3D43] hover:text-[#F2F3F5]"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 pb-12 relative">
      {/* Skip link */}
      <a
        href="#results"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 rounded-md bg-[#FF7A1A] px-3 py-2 text-[#111214]"
      >
        Skip to results
      </a>

      {/* Header section */}
      <section className="mt-8 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[#F2F3F5] mb-3">CDID Rim Showcase</h1>
        <p className="text-[#9AA0AA] text-lg">Custom rims for Car Driving Indonesia. Search, filter, and copy the Asset ID.</p>

        {/* Search box */}
        <div className="mt-6">
          <label htmlFor="search" className="sr-only">Search rims by name or brand</label>
          <input
            id="search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or brand..."
            className="w-full px-4 py-3 rounded-lg bg-[#1A1C20] border border-[#2A2D33] text-[#F2F3F5] placeholder-[#9AA0AA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A1A] transition-colors duration-150"
          />
        </div>
      </section>

      {/* Filter section */}
      <div className="mb-6">
        {/* Mobile filter toggle */}
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className="md:hidden w-full mb-4 px-4 py-3 rounded-lg bg-[#1A1C20] border border-[#2A2D33] text-[#F2F3F5] flex items-center justify-between focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A1A]"
          aria-expanded={showFilters}
          aria-controls="filter-panel"
        >
          <span className="font-medium">
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </span>
          <span className="text-[#9AA0AA]">{showFilters ? "−" : "+"}</span>
        </button>

        {/* Filter panel */}
        <div
          id="filter-panel"
          className={`${showFilters ? "block" : "hidden"} md:block`}
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {groups.map(({ key, label, options }) => {
              if (options.length === 0) return null;

              return (
                <fieldset key={key} className="border-none p-0 m-0">
                  <legend className="text-xs font-semibold text-[#9AA0AA] uppercase tracking-wider mb-3">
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
      </div>

      {/* Results bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-3">
        <p aria-live="polite" className="text-[#F2F3F5] font-medium">
          {filteredRims.length === 1
            ? "1 rim"
            : `${filteredRims.length} rims`}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearAll}
            className="px-4 py-2 rounded-lg border border-[#2A2D33] text-[#9AA0AA] hover:text-[#F2F3F5] hover:border-[#3A3D43] hover:bg-[#1A1C20] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A1A] transition-colors duration-150"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Results container - always rendered */}
      <div id="results" tabIndex={-1} className="min-h-[200px]">
        {/* Empty state: no published rims */}
        {rims.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-[#9AA0AA] text-lg">No rims published yet.</p>
          </div>
        )}

        {/* Empty state: no results */}
        {rims.length > 0 && filteredRims.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-[#9AA0AA] text-lg mb-4">No rims match your search or filters.</p>
            <button
              type="button"
              onClick={handleClearAll}
              className="px-4 py-2 rounded-lg bg-[#FF7A1A] text-[#111214] font-medium hover:bg-[#e66b15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A1A] transition-colors duration-150"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results grid */}
        {filteredRims.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {filteredRims.map((rim, index) => (
              <RimCard
                key={rim.id}
                rim={rim}
                priority={index < 4}
                highlighted={rim.slug === highlightSlug}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
