import Link from "next/link";
import PhotoSlot from "@/components/home/PhotoSlot";
import { HOME_PHOTOS } from "@/lib/home-photos";

export default function Hero() {
  const [heroPhoto] = HOME_PHOTOS;

  return (
    <section className="mb-16">
      <div className="grid gap-10 md:grid-cols-2 md:items-center md:gap-x-12 lg:gap-x-24 xl:gap-x-36">
        <div className="min-w-0">
          <h1 className="text-[clamp(2.5rem,6vw,5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em] text-text">
            Find a rim.
            <br />
            Copy its ID.
          </h1>
          <p className="mt-6 max-w-[540px] text-[17px] leading-relaxed text-muted">
            Browse the collection of custom rims for Car Driving Indonesia, compare the specs,
            and copy each Roblox Asset ID for your build.
          </p>
          <Link
            href="/catalog"
            className="mt-8 inline-flex min-h-[44px] items-center justify-center rounded-full border border-transparent bg-accent px-6 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90"
          >
            Browse catalog
          </Link>
        </div>
        <div className="min-w-0">
          <PhotoSlot
            src={heroPhoto?.src}
            alt={heroPhoto?.alt ?? ""}
            aspectRatio="4 / 3"
          />
        </div>
      </div>
    </section>
  );
}
