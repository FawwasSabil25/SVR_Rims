import Link from "next/link";
import { HeroStripe, HERO_STYLE } from "@/components/HeroBackdrop";
import { PAGE_HERO_IMAGES } from "@/lib/hero-images";
import { resolveHeroPhotos } from "@/lib/hero-photo";
import type { PublishedRim } from "@/lib/catalog/query";
import HeroSearch from "./HeroSearch";

type HeroProps = {
  rims: PublishedRim[];
};

export default function Hero({ rims }: HeroProps) {
  const heroPhoto = resolveHeroPhotos(PAGE_HERO_IMAGES.home);
  const hasPhoto = heroPhoto.light || heroPhoto.dark;

  return (
    <section className="catalog-bleed home-hero" style={HERO_STYLE}>
      <div className="home-hero-stage">
        {/* Layer 0: full-bleed photo background on md+ only; hidden below 768px so it is not downloaded. */}
        {hasPhoto && (
          <div className="home-hero-media hidden md:block" aria-hidden="true">
            {heroPhoto.light && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={heroPhoto.light.src}
                alt=""
                width={heroPhoto.light.width}
                height={heroPhoto.light.height}
                fetchPriority="high"
                className="home-hero-photo home-hero-photo-light"
              />
            )}
            {heroPhoto.dark && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={heroPhoto.dark.src}
                alt=""
                width={heroPhoto.dark.width}
                height={heroPhoto.dark.height}
                fetchPriority="high"
                className="home-hero-photo home-hero-photo-dark"
              />
            )}
          </div>
        )}
        {/* Layer 1: text and controls sit above the image and gradient. */}
        <div className="home-hero-content">
          <h1 className="display-heading text-[clamp(2.5rem,6vw,5rem)] leading-[0.9] tracking-[-0.04em] text-text">
            From the Community,
            <br />
            For the community.
          </h1>
          <p className="mt-6 max-w-[540px] text-[18px] leading-relaxed text-muted">
            Explore custom rims for CDID, DEJP, and beyond.
            <br />
            Browse different styles, compare specs, and find the right fit for your build!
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
      </div>
      {/* Layer 2: stripe sits below the hero, never over the photo or text. */}
      <HeroStripe />
    </section>
  );
}
