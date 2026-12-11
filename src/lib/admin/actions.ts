"use server";

import { requireAdmin } from "@/lib/auth/requireAdmin";
import { revalidatePath } from "next/cache";

const MAX_LENGTH = 60;

function normalizeName(name: string) {
  return name.trim();
}

export async function createBrand(formData: FormData) {
  const { supabase } = await requireAdmin();

  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length === 0 || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  // Case-insensitive check before inserting
  const { data: existing } = await supabase
    .from("brands")
    .select("id", { count: "exact", head: true })
    .ilike("name", name);

  if (existing && existing.length > 0) {
    throw new Error("An item with this name already exists.");
  }

  const { error } = await supabase.from("brands").insert({ name });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/brands");
}

export async function createColor(formData: FormData) {
  const { supabase } = await requireAdmin();

  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length === 0 || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  // Case-insensitive check before inserting
  const { data: existing } = await supabase
    .from("colors")
    .select("id", { count: "exact", head: true })
    .ilike("name", name);

  if (existing && existing.length > 0) {
    throw new Error("An item with this name already exists.");
  }

  const { error } = await supabase.from("colors").insert({ name });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/colors");
}

export async function createFinish(formData: FormData) {
  const { supabase } = await requireAdmin();

  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length === 0 || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  // Case-insensitive check before inserting
  const { data: existing } = await supabase
    .from("finishes")
    .select("id", { count: "exact", head: true })
    .ilike("name", name);

  if (existing && existing.length > 0) {
    throw new Error("An item with this name already exists.");
  }

  const { error } = await supabase.from("finishes").insert({ name });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/finishes");
}

export async function createTag(formData: FormData) {
  const { supabase } = await requireAdmin();

  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length === 0 || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  // Case-insensitive check before inserting
  const { data: existing } = await supabase
    .from("tags")
    .select("id", { count: "exact", head: true })
    .ilike("name", name);

  if (existing && existing.length > 0) {
    throw new Error("An item with this name already exists.");
  }

  const { error } = await supabase.from("tags").insert({ name });

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to create item.");
  }

  revalidatePath("/admin/tags");
}

export async function updateBrand(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length === 0 || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  // Case-insensitive check excluding current item
  const { data: existing } = await supabase
    .from("brands")
    .select("id", { count: "exact", head: true })
    .ilike("name", name)
    .neq("id", id);

  if (existing && existing.length > 0) {
    throw new Error("An item with this name already exists.");
  }

  const { error } = await supabase.from("brands").update({ name }).eq("id", id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to update item.");
  }

  revalidatePath("/admin/brands");
}

export async function updateColor(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length === 0 || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  // Case-insensitive check excluding current item
  const { data: existing } = await supabase
    .from("colors")
    .select("id", { count: "exact", head: true })
    .ilike("name", name)
    .neq("id", id);

  if (existing && existing.length > 0) {
    throw new Error("An item with this name already exists.");
  }

  const { error } = await supabase.from("colors").update({ name }).eq("id", id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to update item.");
  }

  revalidatePath("/admin/colors");
}

export async function updateFinish(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length === 0 || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  // Case-insensitive check excluding current item
  const { data: existing } = await supabase
    .from("finishes")
    .select("id", { count: "exact", head: true })
    .ilike("name", name)
    .neq("id", id);

  if (existing && existing.length > 0) {
    throw new Error("An item with this name already exists.");
  }

  const { error } = await supabase.from("finishes").update({ name }).eq("id", id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to update item.");
  }

  revalidatePath("/admin/finishes");
}

export async function updateTag(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  const name = normalizeName(formData.get("name") as string);

  if (!name || name.length === 0 || name.length > MAX_LENGTH) {
    throw new Error("Name must be 1–60 characters.");
  }

  // Case-insensitive check excluding current item
  const { data: existing } = await supabase
    .from("tags")
    .select("id", { count: "exact", head: true })
    .ilike("name", name)
    .neq("id", id);

  if (existing && existing.length > 0) {
    throw new Error("An item with this name already exists.");
  }

  const { error } = await supabase.from("tags").update({ name }).eq("id", id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("An item with this name already exists.");
    }
    throw new Error("Failed to update item.");
  }

  revalidatePath("/admin/tags");
}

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
}

export async function reorderColor(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  const sortOrder = parseInt(formData.get("sort_order") as string, 10);

  if (isNaN(sortOrder)) {
    throw new Error("Invalid sort order.");
  }

  const { error } = await supabase.from("colors").update({ sort_order: sortOrder }).eq("id", id);

  if (error) {
    throw new Error("Failed to update sort order.");
  }

  revalidatePath("/admin/colors");
}

export async function reorderFinish(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  const sortOrder = parseInt(formData.get("sort_order") as string, 10);

  if (isNaN(sortOrder)) {
    throw new Error("Invalid sort order.");
  }

  const { error } = await supabase.from("finishes").update({ sort_order: sortOrder }).eq("id", id);

  if (error) {
    throw new Error("Failed to update sort order.");
  }

  revalidatePath("/admin/finishes");
}
