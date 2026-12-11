"use server";

// Generate slug from name: lowercase, strip diacritics, replace non-alphanumeric runs with `-`, trim hyphens.
// Fall back to `rim` if empty.
export function generateSlug(name: string, existingSlugs: string[] = []): string {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  let slug = normalized || "rim";
  let suffix = 2;

  // Ensure uniqueness
  while (existingSlugs.includes(slug)) {
    slug = `${normalized}-${suffix}`;
    suffix++;
  }

  return slug;
}

// Validate slug format: ^[a-z0-9]+(-[a-z0-9]+)*$
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);
}
