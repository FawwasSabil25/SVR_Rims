export type HomePhoto = {
  /** Path to a file in public/home/, for example "/home/hero.jpg". Leave unset for a placeholder. */
  src?: string;
  /** Optional narrower version for small screens (hero only). */
  srcSmall?: string;
  alt: string;
  /** Optional plain caption shown under a gallery slot. */
  caption?: string;
  /** Intrinsic size of the main file (hero only). */
  width?: number;
  height?: number;
  /** Intrinsic width of the small file (hero only). */
  smallWidth?: number;
};

// Every homepage photo is listed here. The first entry fills the hero slot;
// the next eight entries fill the gallery slots. Add files under public/home/ and set src.
export const HOME_PHOTOS: HomePhoto[] = [
  {
    alt: "Homepage hero car",
    src: "/home/hero-car.webp",
    srcSmall: "/home/hero-car-900.webp",
    width: 2000,
    height: 1000,
    smallWidth: 900,
  },
  { alt: "Gallery photo 1" },
  { alt: "Gallery photo 2" },
  { alt: "Gallery photo 3" },
  { alt: "Gallery photo 4" },
  { alt: "Gallery photo 5" },
  { alt: "Gallery photo 6" },
  { alt: "Gallery photo 7" },
  { alt: "Gallery photo 8" },
];
