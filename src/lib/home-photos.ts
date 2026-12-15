export type HomePhoto = {
  /** Path to a file in public/home/, for example "/home/hero.jpg". Leave unset for a placeholder. */
  src?: string;
  alt: string;
  /** Optional plain caption shown under a gallery slot. */
  caption?: string;
};

// Every homepage photo is listed here. The first entry fills the hero slot;
// the next eight entries fill the gallery slots. Add files under public/home/ and set src.
export const HOME_PHOTOS: HomePhoto[] = [
  { alt: "Homepage hero photo" },
  { alt: "Gallery photo 1" },
  { alt: "Gallery photo 2" },
  { alt: "Gallery photo 3" },
  { alt: "Gallery photo 4" },
  { alt: "Gallery photo 5" },
  { alt: "Gallery photo 6" },
  { alt: "Gallery photo 7" },
  { alt: "Gallery photo 8" },
];
