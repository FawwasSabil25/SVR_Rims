import Footer from "@/components/catalog/Footer";
import SiteNav from "@/components/catalog/SiteNav";
import Hero from "@/components/home/Hero";
import RimNameStrip from "@/components/home/RimNameStrip";
import Stats from "@/components/home/Stats";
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
          <RimNameStrip rims={rims} />
          <Stats rims={rims} />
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
