
"use server";

import { requireAdmin } from "@/lib/auth/requireAdmin";
import { revalidatePath } from "next/cache";

const MAX_LENGTH = 60;

type NameTable = "brands" | "colors" | "finishes" | "tags";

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
  revalidatePath("/rims", "layout");
}

export async function createColor(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  await ensureUniqueName(supabase, "colors", name);

  const { error } = await supabase.from("colors").insert({ name });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/colors");
  revalidatePath("/");
  revalidatePath("/rims", "layout");
}

export async function createFinish(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  await ensureUniqueName(supabase, "finishes", name);

  const { error } = await supabase.from("finishes").insert({ name });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/finishes");
  revalidatePath("/");
  revalidatePath("/rims", "layout");
}

export async function createTag(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  await ensureUniqueName(supabase, "tags", name);

  const { error } = await supabase.from("tags").insert({ name });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/tags");
  revalidatePath("/");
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
  revalidatePath("/rims", "layout");
}

export async function updateTag(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  await ensureUniqueName(supabase, "tags", name, id);

  const { error } = await supabase
    .from("tags")
    .update({ name })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to update item.");
  }

  revalidatePath("/admin/tags");
  revalidatePath("/");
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
  revalidatePath("/rims", "layout");
}

export async function deleteTag(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id") as string;

  const { count, error: cntErr } = await supabase
    .from("rim_tags")
    .select("*", { count: "exact", head: true })
    .eq("tag_id", id);

  if (cntErr) {
    throw new Error("Failed to check usage.");
  }

  if (count && count > 0) {
    throw new Error(`In use by ${count} rim${count === 1 ? "" : "s"}.`);
  }

  const { error } = await supabase.from("tags").delete().eq("id", id);

  if (error) {
    if (error.code === "23503") {
      throw new Error(`In use by ${count ?? 0} rim${count === 1 ? "" : "s"}.`);
    }
    throw new Error("Failed to delete item.");
  }

  revalidatePath("/admin/tags");
  revalidatePath("/");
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
  revalidatePath("/rims", "layout");
}
