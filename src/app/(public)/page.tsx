import Footer from "@/components/catalog/Footer";
import SiteNav from "@/components/catalog/SiteNav";
import Hero from "@/components/home/Hero";
import RimNameStrip from "@/components/home/RimNameStrip";
import FreshArrivals from "@/components/home/FreshArrivals";
import Gallery from "@/components/home/Gallery";
import ClosingBlock from "@/components/home/ClosingBlock";
import WhatsNext from "@/components/home/WhatsNext";
import { getPublishedRims } from "@/lib/catalog/query";

export const revalidate = 60;

export const metadata = {
  title: { absolute: "severe." },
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
          <Hero rims={rims} />
          <RimNameStrip rims={rims} />
          <FreshArrivals rims={rims} />
          <Gallery />
          <ClosingBlock />
          <WhatsNext />
        </div>
      </main>
      <Footer />
    </div>
  );
}
