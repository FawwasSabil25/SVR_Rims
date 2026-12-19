/* eslint-disable @typescript-eslint/no-explicit-any */

import { SupabaseClient } from "@supabase/supabase-js";

export async function getRims(
  supabase: SupabaseClient<any, "public", "public", any, any>,
  statusFilter?: "all" | "draft" | "published"
) {
  let query = supabase
    .from("rims")
    .select(
      "id, name, slug, asset_id, status, image_key, thumb_key, created_at, " +
        "color:colors (id, name), " +
        "finish:finishes (id, name), " +
        "brand:brands (id, name)"
    )
    .order("created_at", { ascending: false });

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error("Failed to load rims.");
  }

  const rims = (data || []).map((item: any) => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    asset_id: item.asset_id,
    status: item.status,
    image_key: item.image_key,
    thumb_key: item.thumb_key,
    created_at: item.created_at,
    color_id: item.color?.id ?? null,
    color_name: item.color?.name ?? null,
    finish_id: item.finish?.id ?? null,
    finish_name: item.finish?.name ?? null,
    brand_id: item.brand?.id ?? null,
    brand_name: item.brand?.name ?? null,
  }));

  return { rims };
}

export async function getDashboardCounts(
  supabase: SupabaseClient<any, "public", "public", any, any>
) {
  const [total, published, draft, brands] = await Promise.all([
    supabase.from("rims").select("id", { count: "exact", head: true }),
    supabase
      .from("rims")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("rims")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase.from("brands").select("id", { count: "exact", head: true }),
  ]);

  if (total.error || published.error || draft.error || brands.error) {
    throw new Error("Failed to load dashboard counts.");
  }

  return {
    total: total.count ?? 0,
    published: published.count ?? 0,
    draft: draft.count ?? 0,
    brands: brands.count ?? 0,
  };
}

export async function getRecentRims(
  supabase: SupabaseClient<any, "public", "public", any, any>,
  limit = 4
) {
  const { data, error } = await supabase
    .from("rims")
    .select("id, name, status, thumb_key, created_at, brand:brands (name)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error("Failed to load recent rims.");
  }

  return {
    rims: (data || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      status: item.status,
      thumb_key: item.thumb_key,
      created_at: item.created_at,
      brand_name: item.brand?.name ?? null,
    })),
  };
}

export async function getNeedsAttentionRims(
  supabase: SupabaseClient<any, "public", "public", any, any>
) {
  const [imageResult, categoryResult] = await Promise.all([
    supabase
      .from("rims")
      .select("id, name")
      .is("image_key", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("rims")
      .select("id, name, rim_categories (rim_id)")
      .order("created_at", { ascending: false }),
  ]);

  if (imageResult.error || categoryResult.error) {
    throw new Error("Failed to load rims needing attention.");
  }

  const byId = new Map<string, { id: string; name: string; issues: string[] }>();

  for (const rim of imageResult.data || []) {
    byId.set(rim.id, { id: rim.id, name: rim.name, issues: ["Missing image"] });
  }

  for (const rim of categoryResult.data || []) {
    const categories = (rim as { rim_categories?: { rim_id: string }[] }).rim_categories;
    if (Array.isArray(categories) && categories.length > 0) continue;
    const existing = byId.get(rim.id);
    if (existing) existing.issues.push("No category");
    else byId.set(rim.id, { id: rim.id, name: rim.name, issues: ["No category"] });
  }

  return { rims: Array.from(byId.values()) };
}

export async function getRimById(
  supabase: SupabaseClient<any, "public", "public", any, any>,
  id: string
): Promise<any> {
  const { data, error } = await supabase
    .from("rims")
    .select(
      "id, slug, name, asset_id, creator_name, status, " +
        "color_id, finish_id, brand_id, " +
        "lugs_pattern, construction, profile, " +
        "image_key, thumb_key, " +
        "created_at, updated_at"
    )
    .eq("id", id)
    .single();

  if (error) {
    throw new Error("Failed to load rim.");
  }

  return data;
}

export async function getRimCategories(
  supabase: SupabaseClient<any, "public", "public", any, any>,
  rimId: string
) {
  const { data, error } = await supabase
    .from("rim_categories")
    .select("category_id")
    .eq("rim_id", rimId);

  if (error) {
    throw new Error("Failed to load categories.");
  }

  return (data || []).map((row: any) => row.category_id);
}

export async function getBrands(supabase: SupabaseClient<any, "public", "public", any, any>) {
  const { data, error } = await supabase
    .from("brands")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load brands.");
  }

  return data || [];
}

export async function getColors(supabase: SupabaseClient<any, "public", "public", any, any>) {
  const { data, error } = await supabase
    .from("colors")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load colors.");
  }

  return data || [];
}

export async function getFinishes(supabase: SupabaseClient<any, "public", "public", any, any>) {
  const { data, error } = await supabase
    .from("finishes")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load finishes.");
  }

  return data || [];
}

export async function getCategories(supabase: SupabaseClient<any, "public", "public", any, any>) {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, sort_order")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load categories.");
  }

  return data || [];
}

export async function getExistingSlugs(supabase: SupabaseClient<any, any, any>, excludeId?: string) {
  let query = supabase.from("rims").select("slug");
  if (excludeId) {
    query = query.neq("id", excludeId);
  }
  const { data, error } = await query;

  if (error) {
    throw new Error("Failed to load slugs.");
  }

  return (data || []).map((row: any) => row.slug);
}
