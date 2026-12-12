// Server-side image validation (no external deps)

export const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type ImageType = typeof ALLOWED_TYPES[number];

export function validateImage(
  type: string,
  size: number
): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_TYPES.includes(type as ImageType)) {
    return { ok: false, error: "Unsupported image format. Use JPEG, PNG, or WebP." };
  }
  if (size === 0) {
    return { ok: false, error: "Image file is empty." };
  }
  if (size > MAX_IMAGE_SIZE) {
    return { ok: false, error: "Image size exceeds 2 MB." };
  }
  return { ok: true };
}
