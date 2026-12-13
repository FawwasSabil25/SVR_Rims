/* eslint-disable @typescript-eslint/no-explicit-any */

import { PublishedRim } from "./query";

type FilterState = {
  brand?: string[];
  color?: string[];
  finish?: string[];
  lugs?: string[];
  construction?: string[];
  profile?: string[];
  buildTags?: string[];
  styleTags?: string[];
};

type FilterOptions = {
  brands: string[];
  colors: string[];
  finishes: string[];
  lugs: string[];
  constructions: string[];
  profiles: string[];
  buildTags: string[];
  styleTags: string[];
};

export function matchesSearch(rim: PublishedRim, query: string): boolean {
  if (!query.trim()) return true;

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;

  const name = rim.name.toLowerCase();
  const brand = rim.brand?.toLowerCase() ?? "";

  return terms.every((term) => name.includes(term) || brand.includes(term));
}

export function matchesFilters(rim: PublishedRim, selected: FilterState): boolean {
  // S1: OR within group, AND across groups
  const brandFilter = selected.brand?.length
    ? selected.brand.some((b) => rim.brand === b)
    : true;
  const colorFilter = selected.color?.length
    ? selected.color.some((c) => rim.color === c)
    : true;
  const finishFilter = selected.finish?.length
    ? selected.finish.some((f) => rim.finish === f)
    : true;
  const lugsFilter = selected.lugs?.length
    ? selected.lugs.some((l) => rim.lugs === l)
    : true;
  const constructionFilter = selected.construction?.length
    ? selected.construction.some((c) => rim.construction === c)
    : true;
  const profileFilter = selected.profile?.length
    ? selected.profile.some((p) => rim.profile === p)
    : true;
  const buildTagFilter = selected.buildTags?.length
    ? selected.buildTags.some((t) => rim.buildTags.includes(t))
    : true;
  const styleTagFilter = selected.styleTags?.length
    ? selected.styleTags.some((t) => rim.styleTags.includes(t))
    : true;

  return (
    brandFilter &&
    colorFilter &&
    finishFilter &&
    lugsFilter &&
    constructionFilter &&
    profileFilter &&
    buildTagFilter &&
    styleTagFilter
  );
}

export function buildFilterOptions(rims: PublishedRim[]): FilterOptions {
  const brands = new Set<string>();
  const colors = new Set<string>();
  const finishes = new Set<string>();
  const lugs = new Set<string>();
  const constructions = new Set<string>();
  const profiles = new Set<string>();
  const buildTags = new Set<string>();
  const styleTags = new Set<string>();

  for (const rim of rims) {
    if (rim.brand) brands.add(rim.brand);
    if (rim.color) colors.add(rim.color);
    if (rim.finish) finishes.add(rim.finish);
    if (rim.lugs) lugs.add(rim.lugs);
    if (rim.construction) constructions.add(rim.construction);
    if (rim.profile) profiles.add(rim.profile);
    rim.buildTags.forEach((t) => buildTags.add(t));
    rim.styleTags.forEach((t) => styleTags.add(t));
  }

  return {
    brands: Array.from(brands).sort(),
    colors: Array.from(colors).sort(),
    finishes: Array.from(finishes).sort(),
    lugs: Array.from(lugs).sort(),
    constructions: Array.from(constructions).sort(),
    profiles: Array.from(profiles).sort(),
    buildTags: Array.from(buildTags).sort(),
    styleTags: Array.from(styleTags).sort(),
  };
}

export function resetFilters(): FilterState {
  return {};
}
