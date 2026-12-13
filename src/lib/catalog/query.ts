/* eslint-disable @typescript-eslint/no-explicit-any */

import { createPublicClient } from "@/lib/supabase/public";
import { getPublicUrl } from "@/lib/storage";

export type PublishedRim = {
  id: string;
  slug: string;
  name: string;
  assetId: string;
  thumbUrl: string;
  brand: string | null;
  color: string | null;
  finish: string | null;
  lugs: string | null;
  construction: string | null;
  profile: string | null;
  buildTags: string[];
  styleTags: string[];
  createdAt: string;
};

export async function getPublishedRims(): Promise<PublishedRim[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("rims")
    .select(
      "id, slug, name, asset_id, thumb_key, " +
        "lugs_pattern, construction, profile, " +
        "created_at, " +
        "brand:brands (name), " +
        "color:colors (name), " +
        "finish:finishes (name), " +
        "rim_tags (tag:tags (name, kind))"
    )
    .eq("status", "published")
    .not("thumb_key", "is", null)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Failed to load published rims.");
  }

  const rims = (data || []).map((item: any): PublishedRim => {
    const buildTags: string[] = [];
    const styleTags: string[] = [];

    (item.rim_tags || []).forEach((rt: any) => {
      if (rt.tag?.kind === "build") {
        buildTags.push(rt.tag.name);
      } else if (rt.tag?.kind === "style") {
        styleTags.push(rt.tag.name);
      }
    });

    return {
      id: item.id,
      slug: item.slug,
      name: item.name,
      assetId: item.asset_id,
      thumbUrl: item.thumb_key ? getPublicUrl(item.thumb_key) : "",
      brand: item.brand?.name ?? null,
      color: item.color?.name ?? null,
      finish: item.finish?.name ?? null,
      lugs: item.lugs_pattern,
      construction: item.construction,
      profile: item.profile,
      buildTags,
      styleTags,
      createdAt: item.created_at,
    };
  });

  return rims;
}
