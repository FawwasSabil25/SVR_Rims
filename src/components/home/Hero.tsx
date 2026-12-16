import { existsSync } from "node:fs";
import { join } from "node:path";
import type { CSSProperties } from "react";
import Link from "next/link";
import { HOME_PHOTOS } from "@/lib/home-photos";
import type { PublishedRim } from "@/lib/catalog/query";
import HeroSearch from "./HeroSearch";

// One source of truth for the hero stripe geometry. The bands and the opaque
// backing polygon are both derived from these points, so they cannot drift apart.
const STRIPE_VIEWBOX_WIDTH = 1440;
const STRIPE_VIEWBOX_HEIGHT = 160;
const STRIPE_VIEWBOX = `0 0 ${STRIPE_VIEWBOX_WIDTH} ${STRIPE_VIEWBOX_HEIGHT}`;
const STRIPE_X = { left: -20, bendStart: 600, bendEnd: 840, right: 1460 };
const STRIPE_BANDS = [
  { topLeft: 66, topRight: 30, fill: "var(--stripe-1)" },
  { topLeft: 90, topRight: 54, fill: "var(--stripe-2)" },
  { topLeft: 114, topRight: 78, fill: "var(--stripe-3)" },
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

function publicFileExists(path?: string) {
  if (!path) return false;
  return existsSync(join(process.cwd(), "public", path.replace(/^\/+/, "")));
}

type HeroProps = {
  rims: PublishedRim[];
};

export default function Hero({ rims }: HeroProps) {
  const [heroPhoto] = HOME_PHOTOS;
  const heroSrc = publicFileExists(heroPhoto?.src) ? heroPhoto?.src : undefined;
  const heroSrcSmall = publicFileExists(heroPhoto?.srcSmall) ? heroPhoto?.srcSmall : undefined;
  const heroWidth = heroPhoto?.width ?? 2000;
  const heroHeight = heroPhoto?.height ?? 1000;
  const smallWidth = heroPhoto?.smallWidth ?? 900;
  const srcSet = heroSrc
    ? [
        heroSrcSmall ? `${heroSrcSmall} ${smallWidth}w` : null,
        `${heroSrc} ${heroWidth}w`,
      ]
        .filter(Boolean)
        .join(", ")
    : undefined;

  // Car alignment uses the same viewBox numbers as the stripe SVG, so the
  // stripe height and the car's bottom edge stay in step at every width.
  const heroStyle = {
    "--hero-stripe-width": STRIPE_VIEWBOX_WIDTH,
    "--hero-stripe-height": STRIPE_VIEWBOX_HEIGHT,
    "--hero-stripe-drop": STRIPE_VIEWBOX_HEIGHT - topBand.topRight,
  } as CSSProperties;

  return (
    <section className="catalog-bleed home-hero" style={heroStyle}>
      {/* Layer 1: page background is the section's own background. */}
      {/* Layer 2: car image, masked at top and sides. */}
      {heroSrc && (
        <div className="home-hero-media" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroSrc}
            srcSet={srcSet}
            sizes="(min-width: 1100px) 57vw, 100vw"
            width={heroWidth}
            height={heroHeight}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            draggable={false}
            className="home-hero-img"
          />
        </div>
      )}
      {/* Layer 3: stripe with an opaque --bg backing polygon, same geometry source. */}
      <div className="home-hero-stripe" aria-hidden="true">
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
      {/* Layer 4: text and button sit above the image. */}
      <div className="home-hero-content">
        <h1 className="display-heading text-[clamp(2.5rem,6vw,5rem)] leading-[0.9] tracking-[-0.04em] text-text">
          From the Community,
          <br />
          For the community.
        </h1>
        <p className="mt-6 max-w-[540px] text-[18px] leading-relaxed text-muted">
          Browse the collection of custom rims for your roblox build, compare the specs,
          and get the style you need.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/catalog"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-transparent bg-accent px-6 text-lg font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90"
          >
            Browse catalog
          </Link>
          <Link
            href="/categories"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-transparent bg-accent px-6 text-lg font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90"
          >
            Browse Categories
          </Link>
        </div>
        <HeroSearch rims={rims} />
      </div>
    </section>
  );
}
