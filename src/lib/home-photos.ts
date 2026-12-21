export type HomePhoto = {
  /** Path to a file in public/home/, for example "/home/hero.jpg". Leave unset for a placeholder. */
  src?: string;
  alt: string;
  /** Optional plain caption shown under a gallery slot. */
  caption?: string;
  /** Author shown in the gallery lightbox. Static for now. */
  author?: string;
  /** Intrinsic size of the file, used for width/height and aspect ratio. */
  width?: number;
  height?: number;
};

// Every homepage photo is listed here. The first entry fills the hero slot;
// the next eight entries fill the gallery slots. Add files under public/home/ and set src.
export const HOME_PHOTOS: HomePhoto[] = [
  {
    alt: "Homepage hero car (light)",
    src: "/home/hero-car-light.webp",
    width: 1778,
    height: 1000,
  },
  { alt: "Gallery photo 1", src: "/home/gallery-1.webp", width: 1440, height: 1078, author: "PlebsiVoXx" },
  { alt: "Gallery photo 2", src: "/home/gallery-2.webp", width: 1440, height: 1078, author: "PlebsiVoXx" },
  { alt: "Gallery photo 3", src: "/home/gallery-3.webp", width: 1440, height: 1078, author: "PlebsiVoXx" },
  { alt: "Gallery photo 4", src: "/home/gallery-4.webp", width: 1440, height: 1078, author: "PlebsiVoXx" },
  { alt: "Gallery photo 5", src: "/home/gallery-5.webp", width: 1440, height: 1078, author: "PlebsiVoXx" },
  { alt: "Gallery photo 6", src: "/home/gallery-6.webp", width: 1440, height: 1080, author: "PlebsiVoXx" },
  { alt: "Gallery photo 7", src: "/home/gallery-7.webp", width: 1440, height: 1078, author: "PlebsiVoXx" },
  { alt: "Gallery photo 8", src: "/home/gallery-8.webp", width: 1440, height: 1080, author: "PlebsiVoXx" },
];
