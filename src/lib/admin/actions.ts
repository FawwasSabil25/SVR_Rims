"use server";

import { requireAdmin } from "@/lib/auth/requireAdmin";
import { revalidatePath } from "next/cache";
import { generateSlug } from "@/lib/rims/slug";
import { escapeLike } from "@/lib/rims/search";
import type { ActionResult } from "@/lib/action-result";

const MAX_LENGTH = 60;
const MAX_DESCRIPTION_LENGTH = 200;
const MIN_SORT_ORDER = -10000;
const MAX_SORT_ORDER = 10000;
const SORT_ORDER_PATTERN = /^-?\d+$/;
const SORT_ORDER_ERROR = `Sort order must be a whole number between ${MIN_SORT_ORDER} and ${MAX_SORT_ORDER}.`;

type NameTable = "brands" | "colors" | "finishes" | "categories";

type SupabaseClient = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

function ok(): ActionResult {
  return { ok: true };
}

function fail(error: string): ActionResult {
  return { ok: false, error };
}

// Generic action name and Postgres code only: never raw rows, ids or user data
function logFailure(action: string, code?: string) {
  if (code) {
    console.error(`Admin action failed: ${action} (${code})`);
  } else {
    console.error(`Admin action failed: ${action}`);
  }
}

async function runAction(
  action: string,
  fallback: string,
  fn: () => Promise<ActionResult>
): Promise<ActionResult> {
  try {
    return await fn();
  } catch {
    logFailure(action);
    return fail(fallback);
  }
}

function readTrimmedString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeName(name: string) {
  return name.trim();
}

function parseSortOrder(raw: string): { ok: true; value: number } | { ok: false } {
  if (!SORT_ORDER_PATTERN.test(raw)) return { ok: false };
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < MIN_SORT_ORDER || value > MAX_SORT_ORDER) {
    return { ok: false };
  }
  return { ok: true, value };
}

async function ensureUniqueName(
  supabase: SupabaseClient,
  table: NameTable,
  name: string,
  excludeId?: string
): Promise<string | null> {
  let query = supabase
    .from(table)
    .select("id", { count: "exact", head: true })
    .ilike("name", escapeLike(name));

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { count, error } = await query;

  if (error) {
    logFailure("ensureUniqueName", error.code);
    return "Failed to check existing item.";
  }

  if ((count ?? 0) > 0) {
    return "An item with this name already exists.";
  }

  return null;
}

// CREATE

export async function createBrand(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("createBrand", "Failed to create item.", async () => {
    const name = normalizeName(readTrimmedString(formData.get("name")));

    if (!name || name.length > MAX_LENGTH) {
      return fail("Name must be 1–60 characters.");
    }

    const uniqueError = await ensureUniqueName(supabase, "brands", name);
    if (uniqueError) return fail(uniqueError);

    const { error } = await supabase.from("brands").insert({ name });

    if (error) {
      if (error.code === "23505") {
        return fail("An item with this name already exists.");
      }
      logFailure("createBrand", error.code);
      return fail("Failed to create item.");
    }

    revalidatePath("/admin/brands");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

export async function createColor(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("createColor", "Failed to create item.", async () => {
    const name = normalizeName(readTrimmedString(formData.get("name")));

    if (!name || name.length > MAX_LENGTH) {
      return fail("Name must be 1–60 characters.");
    }

    const uniqueError = await ensureUniqueName(supabase, "colors", name);
    if (uniqueError) return fail(uniqueError);

    // New colors go last in sort order
    const { data: lastColor, error: orderError } = await supabase
      .from("colors")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (orderError) {
      logFailure("createColor", orderError.code);
      return fail("Failed to read the sort order.");
    }

    const { error } = await supabase
      .from("colors")
      .insert({ name, sort_order: (lastColor?.sort_order ?? -1) + 1 });

    if (error) {
      if (error.code === "23505") {
        return fail("An item with this name already exists.");
      }
      logFailure("createColor", error.code);
      return fail("Failed to create item.");
    }

    revalidatePath("/admin/colors");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

export async function createFinish(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("createFinish", "Failed to create item.", async () => {
    const name = normalizeName(readTrimmedString(formData.get("name")));

    if (!name || name.length > MAX_LENGTH) {
      return fail("Name must be 1–60 characters.");
    }

    const uniqueError = await ensureUniqueName(supabase, "finishes", name);
    if (uniqueError) return fail(uniqueError);

    // New finishes go last in sort order
    const { data: lastFinish, error: orderError } = await supabase
      .from("finishes")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (orderError) {
      logFailure("createFinish", orderError.code);
      return fail("Failed to read the sort order.");
    }

    const { error } = await supabase
      .from("finishes")
      .insert({ name, sort_order: (lastFinish?.sort_order ?? -1) + 1 });

    if (error) {
      if (error.code === "23505") {
        return fail("An item with this name already exists.");
      }
      logFailure("createFinish", error.code);
      return fail("Failed to create item.");
    }

    revalidatePath("/admin/finishes");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

type ParsedCategoryFields =
  | { ok: true; name: string; description: string | null; sortOrder: number | null }
  | { ok: false; error: string };

function parseCategoryFields(formData: FormData): ParsedCategoryFields {
  const name = normalizeName(readTrimmedString(formData.get("name")));
  const rawDescription = readTrimmedString(formData.get("description"));
  const description = rawDescription || null;
  const rawSortOrder = readTrimmedString(formData.get("sort_order"));
  let sortOrder: number | null = null;
  if (rawSortOrder !== "") {
    const parsedSortOrder = parseSortOrder(rawSortOrder);
    if (!parsedSortOrder.ok) {
      return { ok: false, error: SORT_ORDER_ERROR };
    }
    sortOrder = parsedSortOrder.value;
  }

  if (!name || name.length > MAX_LENGTH) {
    return { ok: false, error: "Name must be 1–60 characters." };
  }

  if (description && description.length > MAX_DESCRIPTION_LENGTH) {
    return { ok: false, error: "Description must be 200 characters or fewer." };
  }

  return { ok: true, name, description, sortOrder };
}

type CategorySlugsResult =
  | { ok: true; slugs: string[] }
  | { ok: false; error: string };

async function getCategorySlugs(
  supabase: SupabaseClient,
  excludeId?: string
): Promise<CategorySlugsResult> {
  let query = supabase.from("categories").select("slug");
  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query;
  if (error) {
    logFailure("getCategorySlugs", error.code);
    return { ok: false, error: "Failed to load category slugs." };
  }

  return {
    ok: true,
    slugs: (data || []).map((row: { slug: string }) => row.slug),
  };
}

export async function createCategory(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("createCategory", "Failed to create item.", async () => {
    const parsed = parseCategoryFields(formData);
    if (!parsed.ok) return fail(parsed.error);
    const { name, description, sortOrder } = parsed;

    const uniqueError = await ensureUniqueName(supabase, "categories", name);
    if (uniqueError) return fail(uniqueError);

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
        logFailure("createCategory", orderError.code);
        return fail("Failed to read the sort order.");
      }

      effectiveSortOrder = (lastCategory?.sort_order ?? 0) + 1;
    }

    const slugsResult = await getCategorySlugs(supabase);
    if (!slugsResult.ok) return fail(slugsResult.error);
    const slug = generateSlug(name, slugsResult.slugs);

    const { error } = await supabase
      .from("categories")
      .insert({ name, description, sort_order: effectiveSortOrder, slug });

    if (error) {
      if (error.code === "23505") {
        return fail("An item with this name already exists.");
      }
      logFailure("createCategory", error.code);
      return fail("Failed to create item.");
    }

    revalidatePath("/admin/categories");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/categories");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

// UPDATE

export async function updateBrand(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("updateBrand", "Failed to update item.", async () => {
    const id = readTrimmedString(formData.get("id"));
    const name = normalizeName(readTrimmedString(formData.get("name")));

    if (!id) return fail("Invalid item.");
    if (!name || name.length > MAX_LENGTH) {
      return fail("Name must be 1–60 characters.");
    }

    const uniqueError = await ensureUniqueName(supabase, "brands", name, id);
    if (uniqueError) return fail(uniqueError);

    const { error } = await supabase
      .from("brands")
      .update({ name })
      .eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return fail("An item with this name already exists.");
      }
      logFailure("updateBrand", error.code);
      return fail("Failed to update item.");
    }

    revalidatePath("/admin/brands");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

export async function updateColor(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("updateColor", "Failed to update item.", async () => {
    const id = readTrimmedString(formData.get("id"));
    const name = normalizeName(readTrimmedString(formData.get("name")));

    if (!id) return fail("Invalid item.");
    if (!name || name.length > MAX_LENGTH) {
      return fail("Name must be 1–60 characters.");
    }

    const uniqueError = await ensureUniqueName(supabase, "colors", name, id);
    if (uniqueError) return fail(uniqueError);

    const { error } = await supabase
      .from("colors")
      .update({ name })
      .eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return fail("An item with this name already exists.");
      }
      logFailure("updateColor", error.code);
      return fail("Failed to update item.");
    }

    revalidatePath("/admin/colors");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

export async function updateFinish(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("updateFinish", "Failed to update item.", async () => {
    const id = readTrimmedString(formData.get("id"));
    const name = normalizeName(readTrimmedString(formData.get("name")));

    if (!id) return fail("Invalid item.");
    if (!name || name.length > MAX_LENGTH) {
      return fail("Name must be 1–60 characters.");
    }

    const uniqueError = await ensureUniqueName(supabase, "finishes", name, id);
    if (uniqueError) return fail(uniqueError);

    const { error } = await supabase
      .from("finishes")
      .update({ name })
      .eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return fail("An item with this name already exists.");
      }
      logFailure("updateFinish", error.code);
      return fail("Failed to update item.");
    }

    revalidatePath("/admin/finishes");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

export async function updateCategory(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("updateCategory", "Failed to update item.", async () => {
    const id = readTrimmedString(formData.get("id"));
    if (!id) return fail("Invalid item.");

    const parsed = parseCategoryFields(formData);
    if (!parsed.ok) return fail(parsed.error);
    const { name, description, sortOrder } = parsed;

    const uniqueError = await ensureUniqueName(supabase, "categories", name, id);
    if (uniqueError) return fail(uniqueError);

    const updateData: Record<string, unknown> = { name, description };
    if (sortOrder !== null) updateData.sort_order = sortOrder;

    const { error } = await supabase
      .from("categories")
      .update(updateData)
      .eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return fail("An item with this name already exists.");
      }
      logFailure("updateCategory", error.code);
      return fail("Failed to update item.");
    }

    revalidatePath("/admin/categories");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/categories");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

// DELETE

export async function deleteBrand(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("deleteBrand", "Failed to delete item.", async () => {
    const id = readTrimmedString(formData.get("id"));
    if (!id) return fail("Invalid item.");

    const { count, error: cntErr } = await supabase
      .from("rims")
      .select("*", { count: "exact", head: true })
      .eq("brand_id", id);

    if (cntErr) {
      logFailure("deleteBrand", cntErr.code);
      return fail("Failed to check usage.");
    }

    if (count && count > 0) {
      return fail(`In use by ${count} rim${count === 1 ? "" : "s"}.`);
    }

    const { error } = await supabase.from("brands").delete().eq("id", id);

    if (error) {
      if (error.code === "23503") {
        return fail(`In use by ${count ?? 0} rim${count === 1 ? "" : "s"}.`);
      }
      logFailure("deleteBrand", error.code);
      return fail("Failed to delete item.");
    }

    revalidatePath("/admin/brands");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

export async function deleteColor(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("deleteColor", "Failed to delete item.", async () => {
    const id = readTrimmedString(formData.get("id"));
    if (!id) return fail("Invalid item.");

    const { count, error: cntErr } = await supabase
      .from("rims")
      .select("*", { count: "exact", head: true })
      .eq("color_id", id);

    if (cntErr) {
      logFailure("deleteColor", cntErr.code);
      return fail("Failed to check usage.");
    }

    if (count && count > 0) {
      return fail(`In use by ${count} rim${count === 1 ? "" : "s"}.`);
    }

    const { error } = await supabase.from("colors").delete().eq("id", id);

    if (error) {
      if (error.code === "23503") {
        return fail(`In use by ${count ?? 0} rim${count === 1 ? "" : "s"}.`);
      }
      logFailure("deleteColor", error.code);
      return fail("Failed to delete item.");
    }

    revalidatePath("/admin/colors");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

export async function deleteFinish(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("deleteFinish", "Failed to delete item.", async () => {
    const id = readTrimmedString(formData.get("id"));
    if (!id) return fail("Invalid item.");

    const { count, error: cntErr } = await supabase
      .from("rims")
      .select("*", { count: "exact", head: true })
      .eq("finish_id", id);

    if (cntErr) {
      logFailure("deleteFinish", cntErr.code);
      return fail("Failed to check usage.");
    }

    if (count && count > 0) {
      return fail(`In use by ${count} rim${count === 1 ? "" : "s"}.`);
    }

    const { error } = await supabase.from("finishes").delete().eq("id", id);

    if (error) {
      if (error.code === "23503") {
        return fail(`In use by ${count ?? 0} rim${count === 1 ? "" : "s"}.`);
      }
      logFailure("deleteFinish", error.code);
      return fail("Failed to delete item.");
    }

    revalidatePath("/admin/finishes");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

export async function deleteCategory(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("deleteCategory", "Failed to delete item.", async () => {
    const id = readTrimmedString(formData.get("id"));
    if (!id) return fail("Invalid item.");

    const { count, error: cntErr } = await supabase
      .from("rim_categories")
      .select("*", { count: "exact", head: true })
      .eq("category_id", id);

    if (cntErr) {
      logFailure("deleteCategory", cntErr.code);
      return fail("Failed to check usage.");
    }

    if (count && count > 0) {
      return fail(`In use by ${count} rim${count === 1 ? "" : "s"}.`);
    }

    const { error } = await supabase.from("categories").delete().eq("id", id);

    if (error) {
      if (error.code === "23503") {
        return fail(`In use by ${count ?? 0} rim${count === 1 ? "" : "s"}.`);
      }
      logFailure("deleteCategory", error.code);
      return fail("Failed to delete item.");
    }

    revalidatePath("/admin/categories");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/categories");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

// REORDER

export async function reorderColor(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("reorderColor", "Failed to update sort order.", async () => {
    const id = readTrimmedString(formData.get("id"));
    if (!id) return fail("Invalid item.");

    const parsedSortOrder = parseSortOrder(readTrimmedString(formData.get("sort_order")));
    if (!parsedSortOrder.ok) {
      return fail(SORT_ORDER_ERROR);
    }
    const sortOrder = parsedSortOrder.value;

    const { error } = await supabase
      .from("colors")
      .update({ sort_order: sortOrder })
      .eq("id", id);

    if (error) {
      logFailure("reorderColor", error.code);
      return fail("Failed to update sort order.");
    }

    revalidatePath("/admin/colors");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

export async function reorderFinish(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  return runAction("reorderFinish", "Failed to update sort order.", async () => {
    const id = readTrimmedString(formData.get("id"));
    if (!id) return fail("Invalid item.");

    const parsedSortOrder = parseSortOrder(readTrimmedString(formData.get("sort_order")));
    if (!parsedSortOrder.ok) {
      return fail(SORT_ORDER_ERROR);
    }
    const sortOrder = parsedSortOrder.value;

    const { error } = await supabase
      .from("finishes")
      .update({ sort_order: sortOrder })
      .eq("id", id);

    if (error) {
      logFailure("reorderFinish", error.code);
      return fail("Failed to update sort order.");
    }

    revalidatePath("/admin/finishes");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/rims", "layout");
    return ok();
  });
}

// QUICK ADD (Stage 5d)
//
// The master-data create actions return an error value instead of throwing, so these wrappers
// reuse them, then load the new row and return it (or the error as a value) for the rim form.

export type QuickAddResult =
  | { ok: true; item: { id: string; name: string } }
  | { ok: false; error: string };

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

  const formData = new FormData();
  formData.set("name", trimmed);
  const result = await createBrand(formData);
  if (!result.ok) return result;

  return loadNewItem(supabase, "brands", trimmed);
}

export async function quickAddColor(name: string): Promise<QuickAddResult> {
  const { supabase } = await requireAdmin();
  const trimmed = name.trim();

  const formData = new FormData();
  formData.set("name", trimmed);
  const result = await createColor(formData);
  if (!result.ok) return result;

  return loadNewItem(supabase, "colors", trimmed);
}

export async function quickAddFinish(name: string): Promise<QuickAddResult> {
  const { supabase } = await requireAdmin();
  const trimmed = name.trim();

  const formData = new FormData();
  formData.set("name", trimmed);
  const result = await createFinish(formData);
  if (!result.ok) return result;

  return loadNewItem(supabase, "finishes", trimmed);
}

export async function quickAddCategory(name: string): Promise<QuickAddResult> {
  const { supabase } = await requireAdmin();
  const trimmed = name.trim();

  const formData = new FormData();
  formData.set("name", trimmed);
  const result = await createCategory(formData);
  if (!result.ok) return result;

  return loadNewItem(supabase, "categories", trimmed);
}
