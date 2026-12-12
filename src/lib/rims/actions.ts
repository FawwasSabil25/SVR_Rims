/* eslint-disable @typescript-eslint/no-explicit-any */

"use server";

import { requireAdmin } from "@/lib/auth/requireAdmin";
import { revalidatePath } from "next/cache";
import { generateSlug } from "@/lib/rims/slug";
import { canPublish, validateName, validateAssetId, validateSlug, isUuid } from "@/lib/rims/validate";
import { getExistingSlugs } from "@/lib/rims/query";
import { SupabaseClient } from "@supabase/supabase-js";
import { removeObjects } from "../storage";

type Supabase = SupabaseClient<any, "public", "public", any, any>;

type RimStatus = "draft" | "published";

async function isSlugUnique(
  supabase: Supabase,
  slug: string,
  excludeId?: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("rims")
    .select("id", { count: "exact", head: true })
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error("Failed to check slug.");
  }

  if (!data) return true;

  // If we're updating and the matching slug belongs to the same rim, it's fine
  if (excludeId && data.id === excludeId) return true;

  return false;
}

export async function createRim(formData: FormData) {
  const { supabase } = await requireAdmin();

  const name = formData.get("name") as string;
  const assetId = formData.get("asset_id") as string;
  const slugInput = formData.get("slug") as string;
  const colorId = formData.get("color_id") as string;
  const finishId = formData.get("finish_id") as string;
  const brandId = formData.get("brand_id") as string;
  const lugsPattern = formData.get("lugs_pattern") as string;
  const construction = formData.get("construction") as string;
  const profile = formData.get("profile") as string;
  const buildTagIds = ((formData.get("build_tags") ?? "") as string).split(",").filter(Boolean);
  const styleTagIds = ((formData.get("style_tags") ?? "") as string).split(",").filter(Boolean);
  const status = formData.get("status") as RimStatus;

  // Validate name
  const nameError = validateName(name);
  if (nameError) throw new Error(nameError);

  // Validate asset ID
  const assetIdError = validateAssetId(assetId);
  if (assetIdError) throw new Error(assetIdError);

  // Generate or validate slug
  const existingSlugs = await getExistingSlugs(supabase);
  const slug = slugInput.trim() || generateSlug(name, existingSlugs);
  const slugError = validateSlug(slug);
  if (slugError) throw new Error(slugError);

  // Check slug uniqueness
  if (!isSlugUnique(supabase, slug)) {
    // Find a unique slug by appending -2, -3, etc.
    const baseSlug = slug;
    let counter = 2;
    let finalSlug = `${baseSlug}-${counter}`;
    while (!(await isSlugUnique(supabase, finalSlug))) {
      finalSlug = `${baseSlug}-${counter}`;
      counter++;
    }
  }

  // Validate enums
  if (!["4_lugs", "5_lugs", "6_lugs", "centerlocks", ""].includes(lugsPattern)) {
    throw new Error("Invalid lugs pattern.");
  }
  if (!["monoblock", "2_piece", "3_piece", ""].includes(construction)) {
    throw new Error("Invalid rim construction.");
  }
  if (!["flat", "dish", "deep_dish", ""].includes(profile)) {
    throw new Error("Invalid rim profile.");
  }
  if (status !== "draft" && status !== "published") {
    throw new Error("Invalid status.");
  }

  // Publish is not allowed on create (no image yet)
  if (status === "published" && !canPublish(null)) {
    throw new Error("Cannot publish rim without an image. Please upload an image first.");
  }

  // Validate UUIDs (optional fields)
  if (colorId && colorId !== "" && !isUuid(colorId)) {
    throw new Error("Invalid color.");
  }
  if (finishId && finishId !== "" && !isUuid(finishId)) {
    throw new Error("Invalid finish.");
  }
  if (brandId && brandId !== "" && !isUuid(brandId)) {
    throw new Error("Invalid brand.");
  }

  // Validate tag UUIDs
  const allTagIds = [...buildTagIds, ...styleTagIds];
  if (allTagIds.length > 0) {
    for (const tagId of allTagIds) {
      if (!isUuid(tagId)) {
        throw new Error(`Invalid tag ID: ${tagId}`);
      }
    }
  }

  // Prepare insert data
  const insertData: Record<string, unknown> = {
    name: name.trim(),
    asset_id: assetId.trim(),
    slug: slug,
    status: status,
  };

  if (colorId && colorId !== "") insertData.color_id = colorId;
  if (finishId && finishId !== "") insertData.finish_id = finishId;
  if (brandId && brandId !== "") insertData.brand_id = brandId;
  if (lugsPattern && lugsPattern !== "") insertData.lugs_pattern = lugsPattern;
  if (construction && construction !== "") insertData.construction = construction;
  if (profile && profile !== "") insertData.profile = profile;

  const { data: createdRim, error: insertError } = await supabase
    .from("rims")
    .insert(insertData)
    .select()
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      throw new Error("A rim with this slug already exists. Please choose a different name or slug.");
    }
    throw new Error("Failed to create rim.");
  }

  // Insert tags
  if (allTagIds.length > 0) {
    const tagRows = allTagIds.map((tagId) => ({
      rim_id: createdRim.id,
      tag_id: tagId,
    }));

    const { error: tagsError } = await supabase.from("rim_tags").insert(tagRows);

    if (tagsError) {
      throw new Error("Failed to save tags.");
    }
  }

  revalidatePath("/admin/rims");
}

export async function updateRim(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const assetId = formData.get("asset_id") as string;
  const slugInput = formData.get("slug") as string;
  const colorId = formData.get("color_id") as string;
  const finishId = formData.get("finish_id") as string;
  const brandId = formData.get("brand_id") as string;
  const lugsPattern = formData.get("lugs_pattern") as string;
  const construction = formData.get("construction") as string;
  const profile = formData.get("profile") as string;
  const buildTagIds = ((formData.get("build_tags") ?? "") as string).split(",").filter(Boolean);
  const styleTagIds = ((formData.get("style_tags") ?? "") as string).split(",").filter(Boolean);
  const status = formData.get("status") as RimStatus;

  // Validate rim ID
  if (!isUuid(id)) {
    throw new Error("Invalid rim ID.");
  }

  // Validate name
  const nameError = validateName(name);
  if (nameError) throw new Error(nameError);

  // Validate asset ID
  const assetIdError = validateAssetId(assetId);
  if (assetIdError) throw new Error(assetIdError);

  // Validate slug
  const slug = slugInput.trim();
  const slugError = validateSlug(slug);
  if (slugError) throw new Error(slugError);

  // Check slug uniqueness (excluding current rim)
  const existingSlugs = await getExistingSlugs(supabase, id);
  if (existingSlugs.includes(slug)) {
    throw new Error("A rim with this slug already exists.");
  }

  // Validate enums
  if (!["4_lugs", "5_lugs", "6_lugs", "centerlocks", ""].includes(lugsPattern)) {
    throw new Error("Invalid lugs pattern.");
  }
  if (!["monoblock", "2_piece", "3_piece", ""].includes(construction)) {
    throw new Error("Invalid rim construction.");
  }
  if (!["flat", "dish", "deep_dish", ""].includes(profile)) {
    throw new Error("Invalid rim profile.");
  }
  if (status !== "draft" && status !== "published") {
    throw new Error("Invalid status.");
  }

  // Publish requires image_key (enforce on server)
  if (status === "published") {
    const { data: existingRim, error: rimError } = await supabase
      .from("rims")
      .select("image_key")
      .eq("id", id)
      .single();

    if (rimError) {
      throw new Error("Failed to load rim.");
    }

    if (!canPublish(existingRim?.image_key ?? null)) {
      throw new Error("Cannot publish rim without an image. Please upload an image first.");
    }
  }

  // Validate UUIDs (optional fields)
  if (colorId && colorId !== "" && !isUuid(colorId)) {
    throw new Error("Invalid color.");
  }
  if (finishId && finishId !== "" && !isUuid(finishId)) {
    throw new Error("Invalid finish.");
  }
  if (brandId && brandId !== "" && !isUuid(brandId)) {
    throw new Error("Invalid brand.");
  }

  // Validate tag UUIDs
  const allTagIds = [...buildTagIds, ...styleTagIds];
  if (allTagIds.length > 0) {
    for (const tagId of allTagIds) {
      if (!isUuid(tagId)) {
        throw new Error(`Invalid tag ID: ${tagId}`);
      }
    }
  }

  // Prepare update data
  const updateData: Record<string, unknown> = {
    name: name.trim(),
    asset_id: assetId.trim(),
    slug: slug,
    status: status,
  };

  if (colorId && colorId !== "") updateData.color_id = colorId;
  else updateData.color_id = null;

  if (finishId && finishId !== "") updateData.finish_id = finishId;
  else updateData.finish_id = null;

  if (brandId && brandId !== "") updateData.brand_id = brandId;
  else updateData.brand_id = null;

  if (lugsPattern && lugsPattern !== "") updateData.lugs_pattern = lugsPattern;
  else updateData.lugs_pattern = null;

  if (construction && construction !== "") updateData.construction = construction;
  else updateData.construction = null;

  if (profile && profile !== "") updateData.profile = profile;
  else updateData.profile = null;

  const { error: updateError } = await supabase.from("rims").update(updateData).eq("id", id);

  if (updateError) {
    if (updateError.code === "23505") {
      throw new Error("A rim with this slug already exists.");
    }
    throw new Error("Failed to update rim.");
  }

  // Compute tag differences and update only changed tags
  const currentTagsData = await supabase
    .from("rim_tags")
    .select("tag_id")
    .eq("rim_id", id);

  const currentTagIds = (currentTagsData.data || []).map((row: { tag_id: string }) => row.tag_id);
  const newTagIds = allTagIds;

  // Find tags to insert
  const tagsToAdd = newTagIds.filter((id) => !currentTagIds.includes(id));
  // Find tags to delete
  const tagsToRemove = currentTagIds.filter((id) => !newTagIds.includes(id));

  // Insert new tags first, then delete removed ones
  if (tagsToAdd.length > 0) {
    const tagRows = tagsToAdd.map((tagId) => ({
      rim_id: id,
      tag_id: tagId,
    }));
    const { error: insertError } = await supabase.from("rim_tags").insert(tagRows);
    if (insertError) throw new Error("Failed to add tags.");
  }

  if (tagsToRemove.length > 0) {
    const { error: deleteError } = await supabase
      .from("rim_tags")
      .delete()
      .eq("rim_id", id)
      .in("tag_id", tagsToRemove);
    if (deleteError) throw new Error("Failed to remove tags.");
  }

  revalidatePath(`/admin/rims`);
}

export async function deleteRim(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  if (!isUuid(id)) {
    throw new Error("Invalid rim ID.");
  }

  const { data: rim, error: loadError } = await supabase
    .from("rims")
    .select("image_key, thumb_key")
    .eq("id", id)
    .single();
  if (loadError) {
    throw new Error("Failed to load rim.");
  }

  const { error } = await supabase.from("rims").delete().eq("id", id);
  if (error) {
    throw new Error("Failed to delete rim.");
  }

  // Best-effort cleanup of the stored files
  const keys = [rim?.image_key, rim?.thumb_key].filter((k): k is string => !!k);
  if (keys.length > 0) {
    await removeObjects(supabase, keys);
  }

  revalidatePath("/admin/rims");
}

export async function setRimStatus(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  const status = formData.get("status") as RimStatus;

  // Validate UUID
  if (!isUuid(id)) {
    throw new Error("Invalid rim ID.");
  }

  // Validate status
  if (status !== "draft" && status !== "published") {
    throw new Error("Invalid status.");
  }

  // Check if rim can be published (requires image_key)
  const { data: rim, error: rimError } = await supabase
    .from("rims")
    .select("image_key")
    .eq("id", id)
    .single();

  if (rimError) {
    throw new Error("Failed to load rim.");
  }

  if (status === "published" && !canPublish(rim?.image_key ?? null)) {
    throw new Error("Cannot publish rim without an image. Please upload an image first.");
  }

  const { error } = await supabase.from("rims").update({ status }).eq("id", id);

  if (error) {
    throw new Error("Failed to update status.");
  }

  revalidatePath("/admin/rims");
}
