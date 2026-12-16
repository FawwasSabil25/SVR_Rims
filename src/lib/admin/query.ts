/* eslint-disable @typescript-eslint/no-explicit-any */
import { Database } from "@/lib/supabase/types";

type RowWithRims<T> = T & { rims?: { id: string }[] };
type RowWithRimCategories<T> = T & { rim_categories?: { rim_id: string }[] };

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

export async function getCategories(supabase: any) {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, sort_order, rim_categories (rim_id)")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load categories.");
  }

  const categories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    sort_order: number;
    rim_count: number;
  }> = (data || []).map((item: RowWithRimCategories<Database["public"]["Tables"]["categories"]["Row"]>) => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    description: item.description,
    sort_order: item.sort_order,
    rim_count: item.rim_categories ? item.rim_categories.length : 0,
  }));

  return { categories };
}
