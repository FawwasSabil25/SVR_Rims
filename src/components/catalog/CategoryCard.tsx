import Link from "next/link";
import { CategoryWithCount } from "@/lib/catalog/query";

type CategoryCardProps = {
  category: CategoryWithCount;
  coverSrc?: string;
  featured: boolean;
};

export default function CategoryCard({ category, coverSrc, featured }: CategoryCardProps) {
  return (
    <Link
      href={`/catalog?category=${category.slug}`}
      className={`group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors duration-150 hover:border-[var(--border-hover)] ${
        featured ? "min-[1100px]:col-span-2" : ""
      }`}
    >
      <div
        aria-hidden={coverSrc ? undefined : true}
        className={`w-full overflow-hidden border-b border-border bg-surface ${
          featured ? "aspect-[4/3] min-[1100px]:aspect-[16/9]" : "aspect-[4/3]"
        }`}
      >
        {coverSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverSrc}
            alt={category.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4 md:p-5">
        <h2 className="line-clamp-2 break-words text-base font-semibold text-text md:text-lg">
          {category.name}
        </h2>
        {category.description && (
          <p className="line-clamp-2 break-words text-sm leading-relaxed text-muted">
            {category.description}
          </p>
        )}
        <p className="mt-auto pt-2 text-sm text-muted">
          {category.rimCount} {category.rimCount === 1 ? "rim" : "rims"}
        </p>
      </div>
    </Link>
  );
}
