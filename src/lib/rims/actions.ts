

"use server";

import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { generateSlug } from "@/lib/rims/slug";
import {
  canPublish,
  validateName,
  validateAssetId,
  validateSlug,
  isUuid,
} from "@/lib/rims/validate";
import { getExistingSlugs } from "@/lib/rims/query";
import { processRimImage } from "@/lib/images/process";
import { validateImage } from "@/lib/images/validate";
import { removeObjects, uploadObject } from "@/lib/storage";
import { ASSET_ID_PATTERN, isAllowedImageHost, type SniffedImageType } from "@/lib/roblox/guards";
import { describeThumbnailState, fetchThumbnailInfo } from "@/lib/roblox/thumbnails";
import { downloadThumbnail } from "@/lib/roblox/download";
import { fetchAssetCreator } from "@/lib/roblox/assets";

type RimStatus = "draft" | "published";
type AdminClient = Awaited<ReturnType<typeof requireAdmin>>["supabase"];
type ProcessedImage = Awaited<ReturnType<typeof processRimImage>>;

export type PreviewResult = {
  state: string | null;
  previewUrl: string | null;
  creatorName: string | null;
  error: string | null;
};

// Rim form state: an import failure is returned, not thrown, so the form keeps what was typed
export type RimFormState = { error: string | null };

const SNIFFED_MIME: Record<SniffedImageType, string> = {
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : "Unknown error.";
}

// Returns the uploaded image file from the form, or null when none was chosen.
function getImageFile(formData: FormData): File | null {
  const file = formData.get("image");
  return file instanceof File && file.size > 0 ? file : null;
}

// Validates and converts the file to WebP (full + thumbnail). Throws on bad input.
async function prepareImage(file: File): Promise<ProcessedImage> {
  const check = validateImage(file.type, file.size);
  if (!check.ok) throw new Error(check.error);
  try {
    return await processRimImage(Buffer.from(await file.arrayBuffer()));
  } catch {
    throw new Error("Could not read this image. Try a different file.");
  }
}

// Uploads both files. If the second upload fails, the first is removed.
async function storeImage(supabase: AdminClient, rimId: string, image: ProcessedImage) {
  const base = `rims/${rimId}/${randomUUID()}`;
  const fullKey = `${base}-full.webp`;
  const thumbKey = `${base}-thumb.webp`;

  const fullResult = await uploadObject(supabase, fullKey, image.full, "image/webp");
  if (fullResult.error) throw new Error(`Image upload failed: ${fullResult.error}`);

  const thumbResult = await uploadObject(supabase, thumbKey, image.thumb, "image/webp");
  if (thumbResult.error) {
    await removeObjects(supabase, [fullKey]);
    throw new Error(`Image upload failed: ${thumbResult.error}`);
  }

  return { fullKey, thumbKey };
}

// Roblox import: fetch info, check state and host, download, then run the existing image
// pipeline. Throws on any failure so the caller writes nothing.
async function importRobloxImage(assetId: string): Promise<ProcessedImage> {
  if (!ASSET_ID_PATTERN.test(assetId)) {
    throw new Error("Asset ID must be digits only, 1 to 20 characters.");
  }

  const info = await fetchThumbnailInfo(assetId);
  if (!info.ok) throw new Error(info.error);

  const stateCheck = describeThumbnailState(info.info.state);
  if (!stateCheck.ok) throw new Error(stateCheck.error);

  const { imageUrl } = info.info;
  if (!imageUrl || !isAllowedImageHost(imageUrl)) {
    throw new Error("The thumbnail is not on an allowed host.");
  }

  const download = await downloadThumbnail(imageUrl);
  if (!download.ok) throw new Error(download.error);

  const check = validateImage(SNIFFED_MIME[download.image.type], download.image.bytes.length);
  if (!check.ok) throw new Error(check.error);

  try {
    return await processRimImage(Buffer.from(download.image.bytes));
  } catch {
    throw new Error("Could not read this image. Try a different Asset ID.");
  }
}

// Preview only: returns the thumbnail URL for the admin form. Downloads nothing.
export async function previewRobloxThumbnail(assetId: string): Promise<PreviewResult> {
  await requireAdmin();

  const trimmed = (assetId ?? "").trim();
  if (!ASSET_ID_PATTERN.test(trimmed)) {
    return { state: null, previewUrl: null, creatorName: null, error: "Asset ID must be digits only, 1 to 20 characters." };
  }

  const result = await fetchThumbnailInfo(trimmed);
  if (!result.ok) {
    return { state: null, previewUrl: null, creatorName: null, error: result.error };
  }

  const { state, imageUrl } = result.info;
  const stateCheck = describeThumbnailState(state);
  if (!stateCheck.ok) {
    return { state, previewUrl: null, creatorName: null, error: stateCheck.error };
  }

  const creator = await fetchAssetCreator(trimmed);
  if (!creator.ok) return { state, previewUrl: null, creatorName: null, error: creator.error };

  // Completed is not enough on its own: the URL must also be on the allowed host
  if (!imageUrl || !isAllowedImageHost(imageUrl)) {
    return { state, previewUrl: null, creatorName: null, error: "The thumbnail is not on an allowed host." };
  }

  return { state, previewUrl: imageUrl, creatorName: creator.creatorName, error: null };
}

export async function createRim(
  _prevState: RimFormState,
  formData: FormData
): Promise<RimFormState> {
  const { supabase } = await requireAdmin();

  const name = formData.get("name") as string;
  const assetId = formData.get("asset_id") as string;
  const colorId = formData.get("color_id") as string;
  const finishId = formData.get("finish_id") as string;
  const brandId = formData.get("brand_id") as string;
  const lugsPattern = formData.get("lugs_pattern") as string;
  const construction = formData.get("construction") as string;
  const profile = formData.get("profile") as string;
  // One entry per checked box: getAll, not get, so every selected category is kept
  const categoryIds = formData
    .getAll("category_ids")
    .filter((value): value is string => typeof value === "string" && value !== "");
  const status = formData.get("status") as RimStatus;

  const nameError = validateName(name);
  if (nameError) return { error: nameError };

  const assetIdError = validateAssetId(assetId);
  if (assetIdError) return { error: assetIdError };

  // Slug: always generated from the name on create (the form has no slug field)
  const existingSlugs = await getExistingSlugs(supabase);
  const slug = generateSlug(name, existingSlugs);
  const slugError = validateSlug(slug);
  if (slugError) return { error: slugError };

  if (!["4_lugs", "5_lugs", "6_lugs", "centerlocks", "any", ""].includes(lugsPattern)) {
    return { error: "Invalid lugs pattern." };
  }
  if (!["monoblock", "2_piece", "3_piece", ""].includes(construction)) {
    return { error: "Invalid rim construction." };
  }
  if (!["flat", "dish", "deep_dish", ""].includes(profile)) {
    return { error: "Invalid rim profile." };
  }
  if (status !== "draft" && status !== "published") {
    return { error: "Invalid status." };
  }

  if (colorId && !isUuid(colorId)) return { error: "Invalid color." };
  if (finishId && !isUuid(finishId)) return { error: "Invalid finish." };
  if (brandId && !isUuid(brandId)) return { error: "Invalid brand." };

  for (const categoryId of categoryIds) {
    if (!isUuid(categoryId)) return { error: "Invalid category." };
  }

  // Image: the manual file wins; otherwise an explicit Roblox flag imports by Asset ID.
  // All fetching and processing happens BEFORE inserting, so a failure creates no rim.
  const file = getImageFile(formData);
  const useRobloxImage = !file && formData.get("use_roblox_image") === "1";
  if (status === "published" && !file && !useRobloxImage) {
    return { error: "Cannot publish rim without an image. Please choose an image." };
  }
  let image: ProcessedImage | null = null;
  const creator = await fetchAssetCreator(assetId.trim());
  if (!creator.ok) return { error: creator.error };
  if (file) {
    try {
      image = await prepareImage(file);
    } catch (e) {
      return { error: errorMessage(e) };
    }
  } else if (useRobloxImage) {
    try {
      image = await importRobloxImage(assetId.trim());
    } catch (e) {
      return { error: errorMessage(e) };
    }
  }

  // The rim is always inserted as a draft; publishing happens after the image is attached
  const insertData: Record<string, unknown> = {
    name: name.trim(),
    asset_id: assetId.trim(),
    slug,
    status: "draft",
  };
  if (colorId) insertData.color_id = colorId;
  if (finishId) insertData.finish_id = finishId;
  if (brandId) insertData.brand_id = brandId;
  if (lugsPattern) insertData.lugs_pattern = lugsPattern;
  if (construction) insertData.construction = construction;
  if (profile) insertData.profile = profile;
  insertData.creator_name = creator.creatorName;

  const { data: createdRim, error: insertError } = await supabase
    .from("rims")
    .insert(insertData)
    .select("id")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      return { error: "A rim with this slug already exists. Please choose a different name." };
    }
    return { error: "Failed to create rim." };
  }

  // From here the draft row exists. Any failure redirects to its edit page instead of
  // returning an error, so the owner cannot resubmit and create a duplicate.
  const savedDraft: () => never = () => {
    revalidatePath("/admin/rims");
    revalidatePath("/");
    revalidatePath("/catalog");
    revalidatePath("/categories");
    revalidatePath("/rims", "layout");
    redirect(`/admin/rims/${createdRim.id}/edit`);
  };

  if (categoryIds.length > 0) {
    const categoryRows = categoryIds.map((categoryId) => ({ rim_id: createdRim.id, category_id: categoryId }));
    const { error: categoriesError } = await supabase.from("rim_categories").insert(categoryRows);
    if (categoriesError) savedDraft();
  }

  if (image) {
    let keys: { fullKey: string; thumbKey: string };
    try {
      keys = await storeImage(supabase, createdRim.id, image);
    } catch {
      savedDraft();
    }

    const { error: attachError } = await supabase
      .from("rims")
      .update({
        image_key: keys.fullKey,
        thumb_key: keys.thumbKey,
        ...(status === "published" ? { status: "published" } : {}),
      })
      .eq("id", createdRim.id);

    if (attachError) {
      await removeObjects(supabase, [keys.fullKey, keys.thumbKey]);
      savedDraft();
    }
  }

  revalidatePath("/admin/rims");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/categories");
  revalidatePath("/rims", "layout");
  redirect("/admin/rims");
}

export async function updateRim(
  _prevState: RimFormState,
  formData: FormData
): Promise<RimFormState> {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const assetId = formData.get("asset_id") as string;
  const slug = ((formData.get("slug") ?? "") as string).trim();
  const colorId = formData.get("color_id") as string;
  const finishId = formData.get("finish_id") as string;
  const brandId = formData.get("brand_id") as string;
  const lugsPattern = formData.get("lugs_pattern") as string;
  const construction = formData.get("construction") as string;
  const profile = formData.get("profile") as string;
  // One entry per checked box: getAll, not get, so every selected category is kept
  const categoryIds = formData
    .getAll("category_ids")
    .filter((value): value is string => typeof value === "string" && value !== "");
  const status = formData.get("status") as RimStatus;

  if (!isUuid(id)) return { error: "Invalid rim ID." };

  const nameError = validateName(name);
  if (nameError) return { error: nameError };

  const assetIdError = validateAssetId(assetId);
  if (assetIdError) return { error: assetIdError };

  const slugError = validateSlug(slug);
  if (slugError) return { error: slugError };

  const existingSlugs = await getExistingSlugs(supabase, id);
  if (existingSlugs.includes(slug)) {
    return { error: "A rim with this slug already exists." };
  }

  if (!["4_lugs", "5_lugs", "6_lugs", "centerlocks", "any", ""].includes(lugsPattern)) {
    return { error: "Invalid lugs pattern." };
  }
  if (!["monoblock", "2_piece", "3_piece", ""].includes(construction)) {
    return { error: "Invalid rim construction." };
  }
  if (!["flat", "dish", "deep_dish", ""].includes(profile)) {
    return { error: "Invalid rim profile." };
  }
  if (status !== "draft" && status !== "published") {
    return { error: "Invalid status." };
  }

  if (colorId && !isUuid(colorId)) return { error: "Invalid color." };
  if (finishId && !isUuid(finishId)) return { error: "Invalid finish." };
  if (brandId && !isUuid(brandId)) return { error: "Invalid brand." };

  for (const categoryId of categoryIds) {
    if (!isUuid(categoryId)) return { error: "Invalid category." };
  }

  // Current image keys (needed for the publish rule and for removing the old files)
  const { data: existingRim, error: rimError } = await supabase
    .from("rims")
    .select("image_key, thumb_key, asset_id")
    .eq("id", id)
    .single();
  if (rimError) return { error: "Failed to load rim." };

  // New image (optional): the manual file wins; otherwise an explicit Roblox flag imports
  // by Asset ID. All fetching and processing happens before touching anything.
  const file = getImageFile(formData);
  const useRobloxImage = !file && formData.get("use_roblox_image") === "1";
  let image: ProcessedImage | null = null;
  let creatorName: string | null = null;
  if (assetId.trim() !== existingRim.asset_id || formData.get("use_roblox_image") === "1") {
    const creator = await fetchAssetCreator(assetId.trim());
    if (!creator.ok) return { error: creator.error };
    creatorName = creator.creatorName;
  }
  if (file) {
    try {
      image = await prepareImage(file);
    } catch (e) {
      return { error: errorMessage(e) };
    }
  } else if (useRobloxImage) {
    try {
      image = await importRobloxImage(assetId.trim());
    } catch (e) {
      return { error: errorMessage(e) };
    }
  }

  if (status === "published" && !image && !canPublish(existingRim?.image_key ?? null)) {
    return { error: "Cannot publish rim without an image. Please choose an image." };
  }

  const updateData: Record<string, unknown> = {
    name: name.trim(),
    asset_id: assetId.trim(),
    slug,
    status,
    color_id: colorId || null,
    finish_id: finishId || null,
    brand_id: brandId || null,
    lugs_pattern: lugsPattern || null,
    construction: construction || null,
    profile: profile || null,
  };

  // Upload the new files first; the database only points to them once they exist
  let newKeys: { fullKey: string; thumbKey: string } | null = null;
  if (image) {
    try {
      newKeys = await storeImage(supabase, id, image);
    } catch (e) {
      return { error: errorMessage(e) };
    }
    updateData.image_key = newKeys.fullKey;
    updateData.thumb_key = newKeys.thumbKey;
  }
  if (creatorName) updateData.creator_name = creatorName;

  const { error: updateError } = await supabase.from("rims").update(updateData).eq("id", id);

  if (updateError) {
    if (newKeys) await removeObjects(supabase, [newKeys.fullKey, newKeys.thumbKey]);
    if (updateError.code === "23505") {
      return { error: "A rim with this slug already exists." };
    }
    return { error: "Failed to update rim." };
  }

  // Remove the previous files only after the database points to the new ones (best-effort)
  if (newKeys) {
    const oldKeys = [existingRim?.image_key, existingRim?.thumb_key].filter(
      (k): k is string => !!k
    );
    if (oldKeys.length > 0) await removeObjects(supabase, oldKeys);
  }

  // Categories: insert the new ones first, then remove the ones that were unselected
  const { data: currentCategories } = await supabase
    .from("rim_categories")
    .select("category_id")
    .eq("rim_id", id);

  const currentCategoryIds = (currentCategories || []).map((row: { category_id: string }) => row.category_id);
  const categoriesToAdd = categoryIds.filter((c) => !currentCategoryIds.includes(c));
  const categoriesToRemove = currentCategoryIds.filter((c: string) => !categoryIds.includes(c));

  if (categoriesToAdd.length > 0) {
    const categoryRows = categoriesToAdd.map((categoryId) => ({ rim_id: id, category_id: categoryId }));
    const { error: insertError } = await supabase.from("rim_categories").insert(categoryRows);
    if (insertError) return { error: "Rim updated, but adding the new categories failed." };
  }

  if (categoriesToRemove.length > 0) {
    const { error: deleteError } = await supabase
      .from("rim_categories")
      .delete()
      .eq("rim_id", id)
      .in("category_id", categoriesToRemove);
    if (deleteError) return { error: "Rim updated, but removing the old categories failed." };
  }

  revalidatePath("/admin/rims");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/categories");
  revalidatePath("/rims", "layout");
  redirect("/admin/rims");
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
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/categories");
  revalidatePath("/rims", "layout");
}

export async function setRimStatus(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = formData.get("id") as string;
  const status = formData.get("status") as RimStatus;

  if (!isUuid(id)) {
    throw new Error("Invalid rim ID.");
  }

  if (status !== "draft" && status !== "published") {
    throw new Error("Invalid status.");
  }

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
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/categories");
  revalidatePath("/rims", "layout");
}
