import Link from "next/link";
import Footer from "@/components/catalog/Footer";
import WhatsNextButton from "@/components/catalog/WhatsNextButton";
import CategoryCard from "@/components/catalog/CategoryCard";
import SiteNav from "@/components/catalog/SiteNav";
import HeroBackdrop, { HERO_STYLE } from "@/components/HeroBackdrop";
import { getCategoriesWithCounts, getPublishedRims } from "@/lib/catalog/query";
import { CATEGORY_COVERS } from "@/lib/categories/covers";
import { PAGE_HERO_IMAGES } from "@/lib/hero-images";
import { resolveHeroPhotos } from "@/lib/hero-photo";

export default async function CategoriesPage() {
  const [categories, rims] = await Promise.all([
    getCategoriesWithCounts(),
    getPublishedRims(),
  ]);
  const heroPhoto = resolveHeroPhotos(PAGE_HERO_IMAGES.categories);
  const brandCount = new Set(
    rims.map((rim) => rim.brand).filter((brand): brand is string => !!brand)
  ).size;
  const coverBySlug = new Map(CATEGORY_COVERS.map((cover) => [cover.slug, cover.src]));

  return (
    <div className="catalog-shell flex min-h-screen flex-col">
      <SiteNav rimCount={rims.length} brandCount={brandCount} current="categories" />
      <main className="flex-1">
        <div className="w-full px-6 pt-24 pb-12 md:px-10">
          <header
            className="catalog-bleed page-hero mb-10 md:mb-12"
            style={HERO_STYLE}
          >
            <div className="page-hero-content">
              <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
                <ol className="flex items-center gap-2">
                  <li>Home</li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="text-text">
                    Categories
                  </li>
                </ol>
              </nav>

              <div className="mt-8 md:mt-12">
                <p className="mb-4 text-[clamp(1.5rem,2.4vw,2.5rem)] font-bold uppercase leading-none tracking-[-0.01em] text-accent md:mb-6">
                  s e v e r e.  Rim Shop
                </p>
                <h1 className="text-[clamp(3.75rem,9vw,9.5rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.045em] text-text">
                  PICK A 
                  <br />
                  VIBE.
                </h1>
                <p className="mt-6 max-w-[540px] text-[17px] leading-relaxed text-muted">
                  From track days to slammed builds and muddy trails.
                  <br/>
                  Whatever your vibe is, There&apos;s a style for every build.
                </p>
              </div>
            </div>
            <HeroBackdrop photo={heroPhoto} />
          </header>

          <section aria-label="Categories">
            {categories.length === 0 ? (
              <div className="py-12 text-center">
                <p className="mb-4 text-lg text-muted">No categories have published rims yet.</p>
                <Link
                  href="/catalog"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90"
                >
                  Browse the catalog
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2 min-[1100px]:grid-cols-4 md:gap-6">
                {categories.map((category, index) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    coverSrc={coverBySlug.get(category.slug)}
                    featured={index < 2}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <WhatsNextButton />
      <Footer />
    </div>
  );
}
