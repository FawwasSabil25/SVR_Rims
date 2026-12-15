export type HomePhoto = {
  /** Path to a file in public/home/, for example "/home/hero.jpg". Leave unset for a placeholder. */
  src?: string;
  alt: string;
};

// Every homepage photo is listed here. The first entry fills the hero slot;
// later entries are for the gallery. Add files under public/home/ and set src.
export const HOME_PHOTOS: HomePhoto[] = [
  { alt: "Homepage hero photo" },
];
