import Link from "next/link";
import HeroBackdrop, { HERO_STYLE } from "@/components/HeroBackdrop";
import { PAGE_HERO_IMAGES } from "@/lib/hero-images";
import { resolveHeroPhotos } from "@/lib/hero-photo";
import type { PublishedRim } from "@/lib/catalog/query";
import HeroSearch from "./HeroSearch";

type HeroProps = {
  rims: PublishedRim[];
};

export default function Hero({ rims }: HeroProps) {
  const heroPhoto = resolveHeroPhotos(PAGE_HERO_IMAGES.home);

  return (
    <section className="catalog-bleed home-hero" style={HERO_STYLE}>
      {/* Layer 1: page background is the section's own background. */}
      <HeroBackdrop photo={heroPhoto} sizes="(min-width: 1100px) 57vw, 100vw" />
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
            Browse Catalog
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
