import { notFound } from "next/navigation";
import Catalog from "@/components/catalog/Catalog";
import Footer from "@/components/catalog/Footer";
import { getPublishedRims } from "@/lib/catalog/query";

type CatalogPageProps = {
  highlightSlug?: string;
};

export default async function CatalogPage({ highlightSlug }: CatalogPageProps) {
  const rims = await getPublishedRims();

  if (highlightSlug && !rims.find((rim) => rim.slug === highlightSlug)) {
    notFound();
  }

  return (
    <div className="catalog-shell flex min-h-screen flex-col">
      <main className="flex-1">
        <Catalog rims={rims} highlightSlug={highlightSlug} />
      </main>
      <Footer />
    </div>
  );
}
