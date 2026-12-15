import Footer from "@/components/catalog/Footer";
import SiteNav from "@/components/catalog/SiteNav";
import Hero from "@/components/home/Hero";
import RimNameStrip from "@/components/home/RimNameStrip";
import FreshArrivals from "@/components/home/FreshArrivals";
import BrowseByBrand from "@/components/home/BrowseByBrand";
import Gallery from "@/components/home/Gallery";
import ClosingBlock from "@/components/home/ClosingBlock";
import { getPublishedRims } from "@/lib/catalog/query";

export const revalidate = 60;

export const metadata = {
  title: "CDID Rim Showcase: Custom Rims for Car Driving Indonesia",
  description:
    "Browse the collection of custom rims for Car Driving Indonesia, preview the wheels, and copy each Roblox Asset ID.",
};

export default async function Home() {
  const rims = await getPublishedRims();
  const brandCount = new Set(
    rims.map((rim) => rim.brand).filter((brand): brand is string => !!brand)
  ).size;

  return (
    <div className="catalog-shell flex min-h-screen flex-col">
      <SiteNav rimCount={rims.length} brandCount={brandCount} current="home" />
      <main className="flex-1">
        <div className="w-full px-6 pt-24 pb-12 md:px-10">
          <Hero />
          <div
            aria-hidden="true"
            className="catalog-bleed pointer-events-none mb-16 h-20 overflow-hidden select-none md:h-[140px]"
          >
            <svg
              viewBox="0 0 1440 160"
              preserveAspectRatio="xMidYMid slice"
              className="h-full w-full"
            >
              <path
                className="fill-[var(--stripe-1)]"
                d="M-20 66 L600 66 L840 30 L1460 30 L1460 46 L840 46 L600 82 L-20 82 Z"
              />
              <path
                className="fill-[var(--stripe-2)]"
                d="M-20 90 L600 90 L840 54 L1460 54 L1460 70 L840 70 L600 106 L-20 106 Z"
              />
              <path
                className="fill-[var(--stripe-3)]"
                d="M-20 114 L600 114 L840 78 L1460 78 L1460 94 L840 94 L600 130 L-20 130 Z"
              />
            </svg>
          </div>
          <RimNameStrip rims={rims} />
          <FreshArrivals rims={rims} />
          <BrowseByBrand rims={rims} />
          <Gallery />
          <ClosingBlock />
        </div>
      </main>
      <Footer />
    </div>
  );
}
