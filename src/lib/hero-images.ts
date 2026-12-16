import { HOME_PHOTOS, type HomePhoto } from "./home-photos";

export type PageHeroKey = "home" | "catalog" | "categories";

export type HeroPhotoSet = {
  light: HomePhoto;
  dark: HomePhoto;
};

// Two images per page, one per theme. Drop the files under public/<page>/ with these names.
const [homeHero] = HOME_PHOTOS;

export const PAGE_HERO_IMAGES: Record<PageHeroKey, HeroPhotoSet> = {
  home: {
    light: homeHero ?? { alt: "Homepage hero car (light)" },
    dark: {
      alt: "Homepage hero car (dark)",
      src: "/home/hero-car-dark.webp",
      srcSmall: "/home/hero-car-dark-900.webp",
      width: 2000,
      height: 1000,
      smallWidth: 900,
    },
  },
  catalog: {
    light: {
      alt: "Catalog hero car (light)",
      src: "/catalog/catalog-hero-light.webp",
      srcSmall: "/catalog/catalog-hero-light-900.webp",
      width: 2000,
      height: 1000,
      smallWidth: 900,
    },
    dark: {
      alt: "Catalog hero car (dark)",
      src: "/catalog/catalog-hero-dark.webp",
      srcSmall: "/catalog/catalog-hero-dark-900.webp",
      width: 2000,
      height: 1000,
      smallWidth: 900,
    },
  },
  categories: {
    light: {
      alt: "Categories hero car (light)",
      src: "/categories/categories-hero-light.webp",
      srcSmall: "/categories/categories-hero-light-900.webp",
      width: 2000,
      height: 1000,
      smallWidth: 900,
    },
    dark: {
      alt: "Categories hero car (dark)",
      src: "/categories/categories-hero-dark.webp",
      srcSmall: "/categories/categories-hero-dark-900.webp",
      width: 2000,
      height: 1000,
      smallWidth: 900,
    },
  },
};
