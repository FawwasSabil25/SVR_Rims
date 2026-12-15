import Link from "next/link";
import { PublishedRim } from "@/lib/catalog/query";

type RimNameStripProps = {
  rims: PublishedRim[];
};

export default function RimNameStrip({ rims }: RimNameStripProps) {
  // `rims` arrives newest first from getPublishedRims().
  const names = rims.slice(0, 20);
  if (names.length === 0) return null;

  // Fewer than 6 names is too short to loop; keep the row static.
  const animate = names.length >= 6;
  // Repeat the list inside each half so a half is wider than the widest screen
  // (at least 3000px). The 32px per character estimate stays under the rendered
  // width at the 72px desktop size.
  const copyChars = names.reduce((total, rim) => total + Math.min(rim.name.length, 20), 0);
  const copyWidthEstimate = copyChars * 32 + names.length * 56;
  const repeats = animate
    ? Math.max(1, Math.ceil(24 / names.length), Math.ceil(3000 / copyWidthEstimate))
    : 1;
  // Keep the old pixel speed (estimated from the 20px text and 40px gap) as the
  // larger type makes each copy longer.
  const oldCopyWidthEstimate = copyChars * 9 + names.length * 40;
  const oldSpeed = oldCopyWidthEstimate / (names.length * 2);
  const duration = `${((repeats * copyWidthEstimate) / oldSpeed).toFixed(1)}s`;
  const copies = Array.from({ length: repeats }, (_, index) => index);

  return (
    <section
      aria-label="Rim names"
      className="catalog-bleed mb-16 bg-band px-[calc((100vw_-_100%)/2)] pt-10"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[18px] text-muted">Jump to a rim</p>
        <Link
          href="/catalog"
          className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-border px-4 text-lg font-semibold text-text transition-colors duration-150 hover:border-muted/40"
        >
          View all
        </Link>
      </div>
      <div
        className={
          animate
            ? "catalog-bleed overflow-hidden px-[calc((100vw_-_100%)/2)] py-10 motion-reduce:overflow-x-auto"
            : "catalog-bleed overflow-x-auto px-[calc((100vw_-_100%)/2)] py-10"
        }
      >
        <div
          className={
            animate
              ? "flex w-max catalog-marquee catalog-marquee-left"
              : "flex w-max"
          }
          style={animate ? { animationDuration: duration } : undefined}
        >
          <div className="flex shrink-0 items-center">
            <ul className="flex shrink-0 items-center">
              {names.map((rim) => (
                <li key={rim.id} className="shrink-0 pr-14">
                  <Link
                    href={`/rims/${rim.slug}`}
                    className="block max-w-[20ch] truncate text-[clamp(2rem,3vw,3.25rem)] font-semibold text-muted transition-colors duration-150 hover:text-text focus-visible:text-text"
                  >
                    {rim.name}
                  </Link>
                </li>
              ))}
            </ul>
            {animate &&
              copies.slice(1).map((copyIndex) => (
                <ul
                  key={copyIndex}
                  aria-hidden="true"
                  className="flex shrink-0 items-center motion-reduce:hidden"
                >
                  {names.map((rim) => (
                    <li key={`copy-${copyIndex}-${rim.id}`} className="shrink-0 pr-14">
                      <span className="block max-w-[20ch] truncate text-[clamp(2rem,3vw,3.25rem)] font-semibold text-muted">
                        {rim.name}
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
          </div>
          {animate && (
            <div
              aria-hidden="true"
              className="flex shrink-0 items-center motion-reduce:hidden"
            >
              {copies.map((copyIndex) => (
                <ul key={copyIndex} className="flex shrink-0 items-center">
                  {names.map((rim) => (
                    <li key={`half-${copyIndex}-${rim.id}`} className="shrink-0 pr-14">
                      <span className="block max-w-[20ch] truncate text-[clamp(2rem,3vw,3.25rem)] font-semibold text-muted">
                        {rim.name}
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
