/* eslint-disable @typescript-eslint/no-explicit-any */

import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { getPublicUrl } from "@/lib/storage";

export type PublishedRim = {
  id: string;
  slug: string;
  name: string;
  assetId: string;
  creatorName: string | null;
  thumbUrl: string;
  brand: string | null;
  color: string | null;
  finish: string | null;
  lugs: string | null;
  construction: string | null;
  profile: string | null;
  categories: { name: string; slug: string }[];
  createdAt: string;
};

export type CategoryWithCount = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  rimCount: number;
};

export const getPublishedRims = cache(async (): Promise<PublishedRim[]> => {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("rims")
    .select(
      "id, slug, name, asset_id, creator_name, thumb_key, " +
        "lugs_pattern, construction, profile, " +
        "created_at, " +
        "brand:brands (name), " +
        "color:colors (name), " +
        "finish:finishes (name), " +
        "rim_categories (category:categories (name, slug))"
    )
    .eq("status", "published")
    .not("thumb_key", "is", null)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Failed to load published rims.");
  }

  const rims = (data || []).map((item: any): PublishedRim => {
    const categories: { name: string; slug: string }[] = [];

    (item.rim_categories || []).forEach((rc: any) => {
      if (rc.category?.name && rc.category?.slug) {
        categories.push({ name: rc.category.name, slug: rc.category.slug });
      }
    });

    return {
      id: item.id,
      slug: item.slug,
      name: item.name,
      assetId: item.asset_id,
      creatorName: item.creator_name ?? null,
      thumbUrl: item.thumb_key ? getPublicUrl(item.thumb_key) : "",
      brand: item.brand?.name ?? null,
      color: item.color?.name ?? null,
      finish: item.finish?.name ?? null,
      lugs: item.lugs_pattern,
      construction: item.construction,
      profile: item.profile,
      categories,
      createdAt: item.created_at,
    };
  });

  return rims;
});

// Categories that have at least one published rim with a thumbnail, in sort order.
// RLS limits rim_categories links to published rims; the count also requires thumb_key
// so it matches what /catalog shows.
export async function getCategoriesWithCounts(): Promise<CategoryWithCount[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select(
      "id, name, slug, description, sort_order, " +
        "rim_categories (rims (id, thumb_key))"
    )
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load categories.");
  }

  return (data || [])
    .map((item: any): CategoryWithCount => {
      const links = (item.rim_categories || []) as {
        rims: { id: string; thumb_key: string | null } | null;
      }[];
      const rimCount = links.filter((link) => link.rims?.thumb_key).length;

      return {
        id: item.id,
        name: item.name,
        slug: item.slug,
        description: item.description ?? null,
        rimCount,
      };
    })
    .filter((category) => category.rimCount > 0);
}
