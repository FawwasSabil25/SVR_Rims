
"use server";

import { requireAdmin } from "@/lib/auth/requireAdmin";
import { revalidatePath } from "next/cache";
import { generateSlug } from "@/lib/rims/slug";

const MAX_LENGTH = 60;
const MAX_DESCRIPTION_LENGTH = 200;

type NameTable = "brands" | "colors" | "finishes" | "categories";

type SupabaseClient = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

function normalizeName(name: string) {
  return name.trim();
}

async function ensureUniqueName(
  supabase: SupabaseClient,
  table: NameTable,
  name: string,
  excludeId?: string
) {
  let query = supabase
    .from(table)
    .select("id", { count: "exact", head: true })
    .ilike("name", name);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { count, error } = await query;

  if (error) {
    throw new Error("Failed to check existing item.");
  }

  if ((count ?? 0) > 0) {
    throw new Error("An item with this name already exists.");
  }
}

// CREATE

export async function createBrand(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  await ensureUniqueName(supabase, "brands", name);

  const { error } = await supabase.from("brands").insert({ name });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/brands");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

export async function createColor(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  await ensureUniqueName(supabase, "colors", name);

  // New colors go last in sort order
  const { data: lastColor, error: orderError } = await supabase
    .from("colors")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (orderError) {
    throw new Error("Failed to read the sort order.");
  }

  const { error } = await supabase
    .from("colors")
    .insert({ name, sort_order: (lastColor?.sort_order ?? -1) + 1 });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/colors");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

export async function createFinish(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  await ensureUniqueName(supabase, "finishes", name);

  // New finishes go last in sort order
  const { data: lastFinish, error: orderError } = await supabase
    .from("finishes")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (orderError) {
    throw new Error("Failed to read the sort order.");
  }

  const { error } = await supabase
    .from("finishes")
    .insert({ name, sort_order: (lastFinish?.sort_order ?? -1) + 1 });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/finishes");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

function parseCategoryFields(formData: FormData) {
  const name = normalizeName(formData.get("name") as string);
  const rawDescription = ((formData.get("description") ?? "") as string).trim();
  const description = rawDescription || null;
  const rawSortOrder = ((formData.get("sort_order") ?? "") as string).trim();
  const sortOrder = rawSortOrder === "" ? null : Number(rawSortOrder);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  if (description && description.length > MAX_DESCRIPTION_LENGTH) {
    throw new Error("Description must be 200 characters or fewer.");
  }

  if (sortOrder !== null && (!Number.isFinite(sortOrder) || !Number.isInteger(sortOrder))) {
    throw new Error("Sort order must be a whole number.");
  }

  return { name, description, sortOrder };
}

async function getCategorySlugs(supabase: SupabaseClient, excludeId?: string) {
  let query = supabase.from("categories").select("slug");
  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error("Failed to load category slugs.");
  }

  return (data || []).map((row: { slug: string }) => row.slug);
}

export async function createCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { name, description, sortOrder } = parseCategoryFields(formData);

  await ensureUniqueName(supabase, "categories", name);

  let effectiveSortOrder = sortOrder;
  if (effectiveSortOrder === null) {
    // New categories added inline go last in sort order
    const { data: lastCategory, error: orderError } = await supabase
      .from("categories")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (orderError) {
      throw new Error("Failed to read the sort order.");
    }

    effectiveSortOrder = (lastCategory?.sort_order ?? 0) + 1;
  }

  const existingSlugs = await getCategorySlugs(supabase);
  const slug = generateSlug(name, existingSlugs);

  const { error } = await supabase
    .from("categories")
    .insert({ name, description, sort_order: effectiveSortOrder, slug });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/categories");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

// UPDATE

export async function updateBrand(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  await ensureUniqueName(supabase, "brands", name, id);

  const { error } = await supabase
    .from("brands")
    .update({ name })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to update item.");
  }

  revalidatePath("/admin/brands");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

export async function updateColor(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  await ensureUniqueName(supabase, "colors", name, id);

  const { error } = await supabase
    .from("colors")
    .update({ name })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to update item.");
  }

  revalidatePath("/admin/colors");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

export async function updateFinish(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  await ensureUniqueName(supabase, "finishes", name, id);

  const { error } = await supabase
    .from("finishes")
    .update({ name })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to update item.");
  }

  revalidatePath("/admin/finishes");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

export async function updateCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;
  const { name, description, sortOrder } = parseCategoryFields(formData);

  await ensureUniqueName(supabase, "categories", name, id);

  const existingSlugs = await getCategorySlugs(supabase, id);
  const slug = generateSlug(name, existingSlugs);

  const updateData: Record<string, unknown> = { name, description, slug };
  if (sortOrder !== null) updateData.sort_order = sortOrder;

  const { error } = await supabase
    .from("categories")
    .update(updateData)
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to update item.");
  }

  revalidatePath("/admin/categories");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

// DELETE

export async function deleteBrand(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;

  const { count, error: cntErr } = await supabase
    .from("rims")
    .select("*", { count: "exact", head: true })
    .eq("brand_id", id);

  if (cntErr) {
    throw new Error("Failed to check usage.");
  }

  if (count && count > 0) {
    throw new Error(`In use by ${count} rim${count === 1 ? "" : "s"}.`);
  }

  const { error } = await supabase.from("brands").delete().eq("id", id);

  if (error) {
    if (error.code === "23503") {
      throw new Error(`In use by ${count ?? 0} rim${count === 1 ? "" : "s"}.`);
    }
    throw new Error("Failed to delete item.");
  }

  revalidatePath("/admin/brands");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

export async function deleteColor(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;

  const { count, error: cntErr } = await supabase
    .from("rims")
    .select("*", { count: "exact", head: true })
    .eq("color_id", id);

  if (cntErr) {
    throw new Error("Failed to check usage.");
  }

  if (count && count > 0) {
    throw new Error(`In use by ${count} rim${count === 1 ? "" : "s"}.`);
  }

  const { error } = await supabase.from("colors").delete().eq("id", id);

  if (error) {
    if (error.code === "23503") {
      throw new Error(`In use by ${count ?? 0} rim${count === 1 ? "" : "s"}.`);
    }
    throw new Error("Failed to delete item.");
  }

  revalidatePath("/admin/colors");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

export async function deleteFinish(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;

  const { count, error: cntErr } = await supabase
    .from("rims")
    .select("*", { count: "exact", head: true })
    .eq("finish_id", id);

  if (cntErr) {
    throw new Error("Failed to check usage.");
  }

  if (count && count > 0) {
    throw new Error(`In use by ${count} rim${count === 1 ? "" : "s"}.`);
  }

  const { error } = await supabase.from("finishes").delete().eq("id", id);

  if (error) {
    if (error.code === "23503") {
      throw new Error(`In use by ${count ?? 0} rim${count === 1 ? "" : "s"}.`);
    }
    throw new Error("Failed to delete item.");
  }

  revalidatePath("/admin/finishes");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

export async function deleteCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;

  const { count, error: cntErr } = await supabase
    .from("rim_categories")
    .select("*", { count: "exact", head: true })
    .eq("category_id", id);

  if (cntErr) {
    throw new Error("Failed to check usage.");
  }

  if (count && count > 0) {
    throw new Error(`In use by ${count} rim${count === 1 ? "" : "s"}.`);
  }

  const { error } = await supabase.from("categories").delete().eq("id", id);

  if (error) {
    if (error.code === "23503") {
      throw new Error(`In use by ${count ?? 0} rim${count === 1 ? "" : "s"}.`);
    }
    throw new Error("Failed to delete item.");
  }

  revalidatePath("/admin/categories");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

// REORDER

export async function reorderColor(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;
  const sortOrder = parseInt(formData.get("sort_order") as string, 10);

  if (isNaN(sortOrder)) {
    throw new Error("Invalid sort order.");
  }

  const { error } = await supabase
    .from("colors")
    .update({ sort_order: sortOrder })
    .eq("id", id);

  if (error) {
    throw new Error("Failed to update sort order.");
  }

  revalidatePath("/admin/colors");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

export async function reorderFinish(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;
  const sortOrder = parseInt(formData.get("sort_order") as string, 10);

  if (isNaN(sortOrder)) {
    throw new Error("Invalid sort order.");
  }

  const { error } = await supabase
    .from("finishes")
    .update({ sort_order: sortOrder })
    .eq("id", id);

  if (error) {
    throw new Error("Failed to update sort order.");
  }

  revalidatePath("/admin/finishes");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/rims", "layout");
}

// QUICK ADD (Stage 5d)
//
// The Stage 3 create actions return nothing, so they keep working as form actions on the
// master-data pages. These wrappers reuse them, then load the new row and return it (or the
// error as a value) so the rim form can add and select the item without leaving the page.

export type QuickAddResult =
  | { ok: true; item: { id: string; name: string } }
  | { ok: false; error: string };

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Failed to create item.";
}

async function loadNewItem(
  supabase: SupabaseClient,
  table: NameTable,
  name: string
): Promise<QuickAddResult> {
  // Exact match, never a pattern: a name containing % or _ must not select another row
  const { data, error } = await supabase.from(table).select("id, name").eq("name", name).single();

  if (error || !data) {
    return { ok: false, error: "Item was saved, but could not be loaded." };
  }

  return { ok: true, item: { id: data.id, name: data.name } };
}

export async function quickAddBrand(name: string): Promise<QuickAddResult> {
  const { supabase } = await requireAdmin();
  const trimmed = name.trim();

  try {
    const formData = new FormData();
    formData.set("name", trimmed);
    await createBrand(formData);
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }

  return loadNewItem(supabase, "brands", trimmed);
}

export async function quickAddColor(name: string): Promise<QuickAddResult> {
  const { supabase } = await requireAdmin();
  const trimmed = name.trim();

  try {
    const formData = new FormData();
    formData.set("name", trimmed);
    await createColor(formData);
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }

  return loadNewItem(supabase, "colors", trimmed);
}

export async function quickAddFinish(name: string): Promise<QuickAddResult> {
  const { supabase } = await requireAdmin();
  const trimmed = name.trim();

  try {
    const formData = new FormData();
    formData.set("name", trimmed);
    await createFinish(formData);
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }

  return loadNewItem(supabase, "finishes", trimmed);
}

export async function quickAddCategory(name: string): Promise<QuickAddResult> {
  const { supabase } = await requireAdmin();
  const trimmed = name.trim();

  try {
    const formData = new FormData();
    formData.set("name", trimmed);
    await createCategory(formData);
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }

  return loadNewItem(supabase, "categories", trimmed);
}
