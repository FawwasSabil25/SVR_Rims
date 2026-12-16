// Validation helpers for rim CRUD (pure functions, no Supabase imports)

const MAX_NAME_LENGTH = 80;
const MAX_ASSET_ID_LENGTH = 20;
const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Validate name: trim, 1 to 80 characters
export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return "Name is required.";
  if (trimmed.length > MAX_NAME_LENGTH) return `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  return null;
}

// Validate asset ID: trim, digits only, 1 to 20 characters
export function validateAssetId(assetId: string): string | null {
  const trimmed = assetId.trim();
  if (trimmed.length === 0) return "Asset ID is required.";
  if (trimmed.length > MAX_ASSET_ID_LENGTH) return `Asset ID must be ${MAX_ASSET_ID_LENGTH} characters or fewer.`;
  if (!/^[0-9]+$/.test(trimmed)) return "Asset ID must be digits only.";
  return null;
}

// Validate slug format: ^[a-z0-9]+(-[a-z0-9]+)*$
export function validateSlug(slug: string): string | null {
  if (!SLUG_REGEX.test(slug)) return "Slug must be lowercase letters, numbers, and hyphens only.";
  return null;
}

// Validate enum values
export function isValidEnum<T extends string>(value: string | null, allowed: T[]): value is T | null {
  if (value === null || value === "") return true;
  return allowed.includes(value as T);
}

// Validate UUID (optional)
export function isValidUuid(value: string | null): value is string | null {
  if (value === null || value === "") return true;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

// Validate category IDs (must be UUIDs)
export function isValidCategoryIds(ids: string[]): boolean {
  return ids.every((id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));
}

// Validate status
export function isValidStatus(status: string): status is "draft" | "published" {
  return status === "draft" || status === "published";
}

// Strict UUID helper: full 8-4-4-4-12 hex pattern
export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

// Pure function: can publish only when imageKey is a non-empty string
export function canPublish(imageKey: string | null): boolean {
  return typeof imageKey === "string" && imageKey.length > 0;
}
