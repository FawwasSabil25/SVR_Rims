"use server";

import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { ActionResult } from "@/lib/action-result";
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

function logFailure(action: string, code?: string) {
  if (code) {
    console.error(`Admin action failed: ${action} (${code})`);
  } else {
    console.error(`Admin action failed: ${action}`);
  }
}

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

// Returns the uploaded image file from the form, or null when none was chosen.
function getImageFile(formData: FormData): File | null {
  const file = formData.get("image");
  return file instanceof File && file.size > 0 ? file : null;
}

type PreparedImage =
  | { ok: true; image: ProcessedImage }
  | { ok: false; error: string };

// Validates and converts the file to WebP (full + thumbnail).
async function prepareImage(file: File): Promise<PreparedImage> {
  const check = validateImage(file.type, file.size);
  if (!check.ok) return check;
  try {
    const image = await processRimImage(Buffer.from(await file.arrayBuffer()));
    return { ok: true, image };
  } catch {
    return { ok: false, error: "Could not read this image. Try a different file." };
  }
}

type StoredImage =
  | { ok: true; fullKey: string; thumbKey: string }
  | { ok: false; error: string };

// Uploads both files. If the second upload fails, the first is removed.
async function storeImage(
  supabase: AdminClient,
  rimId: string,
  image: ProcessedImage
): Promise<StoredImage> {
  const base = `rims/${rimId}/${randomUUID()}`;
  const fullKey = `${base}-full.webp`;
  const thumbKey = `${base}-thumb.webp`;

  let fullResult: { error?: string };
  try {
    fullResult = await uploadObject(supabase, fullKey, image.full, "image/webp");
  } catch {
    logFailure("storeImage");
    return { ok: false, error: "Image upload failed. Please try again." };
  }
  if (fullResult.error) {
    logFailure("storeImage");
    return { ok: false, error: "Image upload failed. Please try again." };
  }

  let thumbResult: { error?: string };
  try {
    thumbResult = await uploadObject(supabase, thumbKey, image.thumb, "image/webp");
  } catch {
    await removeObjects(supabase, [fullKey]);
    logFailure("storeImage");
    return { ok: false, error: "Image upload failed. Please try again." };
  }
  if (thumbResult.error) {
    await removeObjects(supabase, [fullKey]);
    logFailure("storeImage");
    return { ok: false, error: "Image upload failed. Please try again." };
  }

  return { ok: true, fullKey, thumbKey };
}

// Roblox import: fetch info, check state and host, download, then run the existing image
// pipeline. Any failure returns an error so the caller writes nothing.
async function importRobloxImage(assetId: string): Promise<PreparedImage> {
  if (!ASSET_ID_PATTERN.test(assetId)) {
    return { ok: false, error: "Asset ID must be digits only, 1 to 20 characters." };
  }

  const info = await fetchThumbnailInfo(assetId);
  if (!info.ok) return info;

  const stateCheck = describeThumbnailState(info.info.state);
  if (!stateCheck.ok) return stateCheck;

  const { imageUrl } = info.info;
  if (!imageUrl || !isAllowedImageHost(imageUrl)) {
    return { ok: false, error: "The thumbnail is not on an allowed host." };
  }

  const download = await downloadThumbnail(imageUrl);
  if (!download.ok) return download;

  const check = validateImage(SNIFFED_MIME[download.image.type], download.image.bytes.length);
  if (!check.ok) return check;

  try {
    const image = await processRimImage(Buffer.from(download.image.bytes));
    return { ok: true, image };
  } catch {
    return { ok: false, error: "Could not read this image. Try a different Asset ID." };
  }
}

// Preview only: returns the thumbnail URL for the admin form. Downloads nothing.
export async function previewRobloxThumbnail(assetId: string): Promise<PreviewResult> {
  await requireAdmin();

  try {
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
  } catch {
    logFailure("previewRobloxThumbnail");
    return { state: null, previewUrl: null, creatorName: null, error: "Could not fetch the thumbnail. Please try again." };
  }
}

export async function createRim(
  _prevState: RimFormState,
  formData: FormData
): Promise<RimFormState> {
  const { supabase } = await requireAdmin();

  const name = readString(formData, "name");
  const assetId = readString(formData, "asset_id");
  const colorId = readString(formData, "color_id");
  const finishId = readString(formData, "finish_id");
  const brandId = readString(formData, "brand_id");
  const lugsPattern = readString(formData, "lugs_pattern");
  const construction = readString(formData, "construction");
  const profile = readString(formData, "profile");
  // One entry per checked box: getAll, not get, so every selected category is kept
  const categoryIds = formData
    .getAll("category_ids")
    .filter((value): value is string => typeof value === "string" && value !== "");
  const status = readString(formData, "status") as RimStatus;

  const nameError = validateName(name);
  if (nameError) return { error: nameError };

  const assetIdError = validateAssetId(assetId);
  if (assetIdError) return { error: assetIdError };

  // Slug: always generated from the name on create (the form has no slug field)
  let existingSlugs: string[];
  try {
    existingSlugs = await getExistingSlugs(supabase);
  } catch {
    logFailure("createRim");
    return { error: "Failed to create rim." };
  }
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
    const prepared = await prepareImage(file);
    if (!prepared.ok) return { error: prepared.error };
    image = prepared.image;
  } else if (useRobloxImage) {
    const imported = await importRobloxImage(assetId.trim());
    if (!imported.ok) return { error: imported.error };
    image = imported.image;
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
    logFailure("createRim", insertError.code);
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
    if (categoriesError) {
      logFailure("createRim", categoriesError.code);
      savedDraft();
    }
  }

  if (image) {
    const stored = await storeImage(supabase, createdRim.id, image);
    if (!stored.ok) savedDraft();

    const { error: attachError } = await supabase
      .from("rims")
      .update({
        image_key: stored.fullKey,
        thumb_key: stored.thumbKey,
        ...(status === "published" ? { status: "published" } : {}),
      })
      .eq("id", createdRim.id);

    if (attachError) {
      logFailure("createRim", attachError.code);
      await removeObjects(supabase, [stored.fullKey, stored.thumbKey]);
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

  const id = readString(formData, "id");
  const name = readString(formData, "name");
  const assetId = readString(formData, "asset_id");
  const slug = readString(formData, "slug").trim();
  const colorId = readString(formData, "color_id");
  const finishId = readString(formData, "finish_id");
  const brandId = readString(formData, "brand_id");
  const lugsPattern = readString(formData, "lugs_pattern");
  const construction = readString(formData, "construction");
  const profile = readString(formData, "profile");
  // One entry per checked box: getAll, not get, so every selected category is kept
  const categoryIds = formData
    .getAll("category_ids")
    .filter((value): value is string => typeof value === "string" && value !== "");
  const status = readString(formData, "status") as RimStatus;

  if (!isUuid(id)) return { error: "Invalid rim ID." };

  const nameError = validateName(name);
  if (nameError) return { error: nameError };

  const assetIdError = validateAssetId(assetId);
  if (assetIdError) return { error: assetIdError };

  const slugError = validateSlug(slug);
  if (slugError) return { error: slugError };

  let existingSlugs: string[];
  try {
    existingSlugs = await getExistingSlugs(supabase, id);
  } catch {
    logFailure("updateRim");
    return { error: "Failed to update rim." };
  }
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
  if (rimError) {
    logFailure("updateRim", rimError.code);
    return { error: "Failed to load rim." };
  }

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
    const prepared = await prepareImage(file);
    if (!prepared.ok) return { error: prepared.error };
    image = prepared.image;
  } else if (useRobloxImage) {
    const imported = await importRobloxImage(assetId.trim());
    if (!imported.ok) return { error: imported.error };
    image = imported.image;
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
    const stored = await storeImage(supabase, id, image);
    if (!stored.ok) return { error: stored.error };
    newKeys = { fullKey: stored.fullKey, thumbKey: stored.thumbKey };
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
    logFailure("updateRim", updateError.code);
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

export async function deleteRim(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const id = readString(formData, "id");
  if (!isUuid(id)) {
    return { ok: false, error: "Invalid rim ID." };
  }

  const { data: rim, error: loadError } = await supabase
    .from("rims")
    .select("image_key, thumb_key")
    .eq("id", id)
    .single();
  if (loadError) {
    logFailure("deleteRim", loadError.code);
    return { ok: false, error: "Failed to load rim." };
  }

  const { error } = await supabase.from("rims").delete().eq("id", id);
  if (error) {
    logFailure("deleteRim", error.code);
    return { ok: false, error: "Failed to delete rim." };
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
  return { ok: true };
}

export async function setRimStatus(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const id = readString(formData, "id");
  const status = readString(formData, "status") as RimStatus;

  if (!isUuid(id)) {
    return { ok: false, error: "Invalid rim ID." };
  }

  if (status !== "draft" && status !== "published") {
    return { ok: false, error: "Invalid status." };
  }

  const { data: rim, error: rimError } = await supabase
    .from("rims")
    .select("image_key")
    .eq("id", id)
    .single();

  if (rimError) {
    logFailure("setRimStatus", rimError.code);
    return { ok: false, error: "Failed to load rim." };
  }

  if (status === "published" && !canPublish(rim?.image_key ?? null)) {
    return { ok: false, error: "Cannot publish rim without an image. Please upload an image first." };
  }

  const { error } = await supabase.from("rims").update({ status }).eq("id", id);

  if (error) {
    logFailure("setRimStatus", error.code);
    return { ok: false, error: "Failed to update status." };
  }

  revalidatePath("/admin/rims");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/categories");
  revalidatePath("/rims", "layout");
  return { ok: true };
}
