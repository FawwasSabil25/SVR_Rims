import type { CSSProperties } from "react";

// One source of truth for the hero stripe geometry. The bands and the opaque
// backing polygon are both derived from these points, so they cannot drift apart.
const STRIPE_VIEWBOX_WIDTH = 1440;
const STRIPE_VIEWBOX_HEIGHT = 160;
const STRIPE_VIEWBOX = `0 0 ${STRIPE_VIEWBOX_WIDTH} ${STRIPE_VIEWBOX_HEIGHT}`;
const STRIPE_X = { left: -20, bendStart: 600, bendEnd: 840, right: 1460 };
const STRIPE_BANDS = [
  { topLeft: 30, topRight: 66, fill: "var(--stripe-1)" },
  { topLeft: 54, topRight: 90, fill: "var(--stripe-2)" },
  { topLeft: 78, topRight: 114, fill: "var(--stripe-3)" },
];
const STRIPE_THICKNESS = 16;

function bandPath({ topLeft, topRight }: { topLeft: number; topRight: number }) {
  const { left, bendStart, bendEnd, right } = STRIPE_X;
  const t = STRIPE_THICKNESS;
  return [
    `M ${left} ${topLeft}`,
    `L ${bendStart} ${topLeft}`,
    `L ${bendEnd} ${topRight}`,
    `L ${right} ${topRight}`,
    `L ${right} ${topRight + t}`,
    `L ${bendEnd} ${topRight + t}`,
    `L ${bendStart} ${topLeft + t}`,
    `L ${left} ${topLeft + t}`,
    "Z",
  ].join(" ");
}

// Starts on the top edge of the top band and fills everything below it.
const topBand = STRIPE_BANDS[0];
const STRIPE_BACKING = [
  `M ${STRIPE_X.left} ${topBand.topLeft}`,
  `L ${STRIPE_X.bendStart} ${topBand.topLeft}`,
  `L ${STRIPE_X.bendEnd} ${topBand.topRight}`,
  `L ${STRIPE_X.right} ${topBand.topRight}`,
  `L ${STRIPE_X.right} ${STRIPE_VIEWBOX_HEIGHT}`,
  `L ${STRIPE_X.left} ${STRIPE_VIEWBOX_HEIGHT}`,
  "Z",
].join(" ");

// Car alignment uses the same viewBox numbers as the stripe SVG, so the
// stripe height and the car's bottom edge stay in step at every width.
export const HERO_STYLE = {
  "--hero-stripe-width": STRIPE_VIEWBOX_WIDTH,
  "--hero-stripe-height": STRIPE_VIEWBOX_HEIGHT,
  "--hero-stripe-drop": STRIPE_VIEWBOX_HEIGHT - topBand.topRight,
} as CSSProperties;

export type ResolvedHeroPhoto = {
  src: string;
  srcSet: string;
  width: number;
  height: number;
};

export type ResolvedHeroPhotos = {
  light: ResolvedHeroPhoto | null;
  dark: ResolvedHeroPhoto | null;
};

type HeroBackdropProps = {
  photo: ResolvedHeroPhotos;
};

export function HeroStripe() {
  return (
    <div className="hero-stripe" aria-hidden="true">
      <svg
        viewBox={STRIPE_VIEWBOX}
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <path d={STRIPE_BACKING} style={{ fill: "var(--bg)" }} />
        {STRIPE_BANDS.map((band) => (
          <path key={band.fill} d={bandPath(band)} style={{ fill: band.fill }} />
        ))}
      </svg>
    </div>
  );
}

export default function HeroBackdrop({ photo }: HeroBackdropProps) {
  const firstPhoto = photo.light ?? photo.dark;

  return (
    <>
      {/* Layer 2: car image, masked at top and sides, ending at the stripe. Hidden below 768px so it is not downloaded. */}
      {firstPhoto && (
        <div
          className="hero-media hidden md:block"
          style={{ aspectRatio: `${firstPhoto.width} / ${firstPhoto.height}` }}
          aria-hidden="true"
        >
          {photo.light && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo.light.src}
              alt=""
              width={photo.light.width}
              height={photo.light.height}
              fetchPriority="high"
              className="hero-img hero-img-light"
            />
          )}
          {photo.dark && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo.dark.src}
              alt=""
              width={photo.dark.width}
              height={photo.dark.height}
              fetchPriority="high"
              className="hero-img hero-img-dark"
            />
          )}
        </div>
      )}
      {/* Layer 3: stripe with an opaque --bg backing polygon, same geometry source. */}
      <HeroStripe />
    </>
  );
}
