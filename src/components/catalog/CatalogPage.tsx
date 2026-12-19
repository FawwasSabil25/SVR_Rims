import { notFound } from "next/navigation";
import Catalog from "@/components/catalog/Catalog";
import Footer from "@/components/catalog/Footer";
import WhatsNextButton from "@/components/catalog/WhatsNextButton";
import { getPublishedRims } from "@/lib/catalog/query";
import { PAGE_HERO_IMAGES } from "@/lib/hero-images";
import { resolveHeroPhotos } from "@/lib/hero-photo";

type CatalogPageProps = {
  highlightSlug?: string;
};

export default async function CatalogPage({ highlightSlug }: CatalogPageProps) {
  const rims = await getPublishedRims();
  const heroPhoto = resolveHeroPhotos(PAGE_HERO_IMAGES.catalog);

  if (highlightSlug && !rims.find((rim) => rim.slug === highlightSlug)) {
    notFound();
  }

  return (
    <div className="catalog-shell flex min-h-screen flex-col">
      <main className="flex-1">
        <Catalog rims={rims} highlightSlug={highlightSlug} heroPhoto={heroPhoto} />
      </main>
      <WhatsNextButton />
      <Footer />
    </div>
  );
}
