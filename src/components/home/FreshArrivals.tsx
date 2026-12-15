import Link from "next/link";
import { PublishedRim } from "@/lib/catalog/query";

type FreshArrivalsProps = {
  rims: PublishedRim[];
};

const CARD_STRIPE_BARS = [
  "bg-[var(--stripe-1)]",
  "bg-[var(--stripe-2)]",
  "bg-[var(--stripe-3)]",
];

export default function FreshArrivals({ rims }: FreshArrivalsProps) {
  // `rims` arrives newest first from getPublishedRims().
  const newest = rims.slice(0, 4);
  if (newest.length === 0) return null;

  return (
    <section className="mb-16">
      <h1 className="display-heading text-[40px] tracking-tight text-text">Fresh arrivals</h1>
      <div className="mt-6 overflow-clip rounded-xl border border-border [overflow-clip-margin:1px]">
        <div className="-ml-px -mt-px grid grid-cols-2 min-[768px]:grid-cols-4">
          {newest.map((rim, index) => (
            <Link
              key={rim.id}
              href={`/rims/${rim.slug}`}
              className="group relative flex flex-col border-t border-l border-border bg-surface focus-visible:outline-offset-[-2px]!"
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none h-1 w-full shrink-0 ${CARD_STRIPE_BARS[index % CARD_STRIPE_BARS.length]}`}
              />
              {/* Cell edge overlay: hover lightens the shared hairline, like the catalog grid. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-10 -inset-px border border-transparent transition-colors duration-150 group-hover:border-muted/40"
              />
              <div className="mx-auto aspect-square w-full max-w-[200px] bg-surface p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={rim.thumbUrl}
                  alt={rim.name}
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-3">
                <h3 className="line-clamp-2 break-words text-base font-semibold text-text">
                  {rim.name}
                </h3>
                {rim.brand && <p className="text-[13px] text-muted">{rim.brand}</p>}
              </div>
            </Link>
          ))}
        </div>
      </div>
      <Link
        href="/catalog"
        className="mt-5 inline-flex min-h-[44px] items-center rounded-full border border-border px-5 text-sm font-semibold text-text transition-colors duration-150 hover:border-muted/40"
      >
        View all
      </Link>
    </section>
  );
}
