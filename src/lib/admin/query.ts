/* eslint-disable @typescript-eslint/no-explicit-any */
import { Database } from "@/lib/supabase/types";

type RowWithRims<T> = T & { rims?: { id: string }[] };
type RowWithRimTags<T> = T & { rim_tags?: { rim_id: string }[] };

export async function getBrands(supabase: any) {
  const { data, error } = await supabase
    .from("brands")
    .select("id, name, rims (id)")
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load brands.");
  }

  const brands = (data || []).map((item: RowWithRims<Database["public"]["Tables"]["brands"]["Row"]>) => ({
    id: item.id,
    name: item.name,
    rim_count: item.rims ? item.rims.length : 0,
  }));

  return { brands };
}

export async function getColors(supabase: any) {
  const { data, error } = await supabase
    .from("colors")
    .select("id, name, sort_order, rims (id)")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load colors.");
  }

  const colors = (data || []).map((item: RowWithRims<Database["public"]["Tables"]["colors"]["Row"]>) => ({
    id: item.id,
    name: item.name,
    sort_order: item.sort_order,
    rim_count: item.rims ? item.rims.length : 0,
  }));

  return { colors };
}

export async function getFinishes(supabase: any) {
  const { data, error } = await supabase
    .from("finishes")
    .select("id, name, sort_order, rims (id)")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load finishes.");
  }

  const finishes = (data || []).map((item: RowWithRims<Database["public"]["Tables"]["finishes"]["Row"]>) => ({
    id: item.id,
    name: item.name,
    sort_order: item.sort_order,
    rim_count: item.rims ? item.rims.length : 0,
  }));

  return { finishes };
}

export async function getTags(supabase: any) {
  const { data, error } = await supabase
    .from("tags")
    .select("id, kind, name, rim_tags (rim_id)")
    .order("kind", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load tags.");
  }

  const tags: Array<{ id: string; kind: "build" | "style"; name: string; rim_count: number }> = (data || []).map((item: RowWithRimTags<Database["public"]["Tables"]["tags"]["Row"]>) => ({
    id: item.id,
    kind: item.kind as "build" | "style",
    name: item.name,
    rim_count: item.rim_tags ? item.rim_tags.length : 0,
  }));

  const buildTags = tags.filter((t) => t.kind === "build");
  const styleTags = tags.filter((t) => t.kind === "style");

  return { tags, buildTags, styleTags };
}
