import Link from "next/link";
import { PublishedRim } from "@/lib/catalog/query";
import { buildFilterOptions } from "@/lib/catalog/filter";

type BrowseByBrandProps = {
  rims: PublishedRim[];
};

export default function BrowseByBrand({ rims }: BrowseByBrandProps) {
  const brandCounts = new Map<string, number>();
  for (const rim of rims) {
    if (rim.brand) brandCounts.set(rim.brand, (brandCounts.get(rim.brand) ?? 0) + 1);
  }
  const brands = buildFilterOptions(rims).brands.map((brand) => ({
    brand,
    count: brandCounts.get(brand) ?? 0,
  }));
  if (brands.length === 0) return null;

  return (
    <section className="mb-16">
      <h2 className="text-xl font-bold tracking-tight text-text md:text-2xl">Browse by brand</h2>
      <div className="mt-6 flex flex-wrap gap-2">
        {brands.map(({ brand, count }) => (
          <Link
            key={brand}
            href="/catalog"
            className="inline-flex min-h-[44px] flex-col justify-center rounded-lg border border-border bg-surface px-4 py-2 text-left transition-colors duration-150 hover:border-muted/40"
          >
            <span className="block text-sm font-medium text-text">{brand}</span>
            <span className="block text-[13px] text-muted">
              {count} {count === 1 ? "rim" : "rims"}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
