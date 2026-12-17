/* eslint-disable @typescript-eslint/no-explicit-any */
import { SupabaseClient } from "@supabase/supabase-js";

// Public URL helper (uses public bucket access)
export function getPublicUrl(key: string): string {
  // ponytail: assumes NEXT_PUBLIC_SUPABASE_URL env var is set
  // upgrade: make configurable if needed
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL!}/storage/v1/object/public/rim-images/${key}`;
}

// Upload a file to Supabase Storage
export async function uploadObject(
  supabase: SupabaseClient<any, any, any, any, any>,
  key: string,
  body: Buffer,
  contentType: string
): Promise<{ error?: string }> {
  const { error } = await supabase.storage
    .from("rim-images")
    .upload(key, body, {
      contentType,
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    return { error: error.message };
  }
  return {};
}

// Remove multiple objects from Supabase Storage
export async function removeObjects(
  supabase: SupabaseClient<any, any, any, any, any>,
  keys: string[]
): Promise<void> {
  if (keys.length === 0) return;
  // Best-effort: never throw, but make failures visible in the server log
  try {
    const { data, error } = await supabase.storage.from("rim-images").remove(keys);
    if (error) {
      console.error("Storage remove failed:", error.message);
    } else if ((data?.length ?? 0) < keys.length) {
      console.error(`Storage remove: removed ${data?.length ?? 0} of ${keys.length} files`);
    }
  } catch (error) {
    console.error("Storage remove threw:", error);
  }
}
