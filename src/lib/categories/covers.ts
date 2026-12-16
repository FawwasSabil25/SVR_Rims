export type CategoryCover = {
  /** Category slug, must match categories.slug. */
  slug: string;
  /** Path to a file in public/categories/, for example "/categories/motorsport.webp". Leave unset for a placeholder box. */
  src?: string;
};

// Add car photos under public/categories/ and set src for each category that has one.
export const CATEGORY_COVERS: CategoryCover[] = [
  // { slug: "motorsport", src: "/categories/motorsport.webp" },
];
