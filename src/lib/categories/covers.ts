export type CategoryCover = {
  /** Category slug, must match categories.slug. */
  slug: string;
  /** Path to a file in public/categories/, for example "/categories/motorsport.webp". Leave unset for a placeholder box. */
  src?: string;
};

// Add car photos under public/categories/ and set src for each category that has one.
export const CATEGORY_COVERS: CategoryCover[] = [
  { slug: "motorsport", src: "/categories/motorsport.webp" },
  { slug: "drift", src: "/categories/drift.webp" },
  { slug: "drag", src: "/categories/drag.webp" },
  { slug: "offroad", src: "/categories/offroad.webp" },
  { slug: "street", src: "/categories/street.webp" },
  { slug: "oem", src: "/categories/oem.webp" },
  { slug: "stance", src: "/categories/stance.webp" },
  { slug: "vip", src: "/categories/vip.webp" },
  { slug: "kalcer", src: "/categories/kalcer.webp" },
  { slug: "retro", src: "/categories/retro.webp" },
];
