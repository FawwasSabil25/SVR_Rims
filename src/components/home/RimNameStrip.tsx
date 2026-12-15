import Link from "next/link";
import { PublishedRim } from "@/lib/catalog/query";
import RimStripPauseButton from "@/components/home/RimStripPauseButton";

type RimNameStripProps = {
  rims: PublishedRim[];
};

export default function RimNameStrip({ rims }: RimNameStripProps) {
  // `rims` arrives newest first from getPublishedRims().
  const names = rims.slice(0, 20);
  if (names.length === 0) return null;

  // Fewer than 6 names is too short to loop; keep the row static.
  const animate = names.length >= 6;
  const duration = `${names.length * 2}s`;

  return (
    <section data-rim-strip data-paused="false" aria-label="Rim names" className="mb-16">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted">Jump to a rim</p>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/catalog"
            className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-border px-4 text-sm font-semibold text-text transition-colors duration-150 hover:border-muted/40"
          >
            View all
          </Link>
          {animate && <RimStripPauseButton />}
        </div>
      </div>
      <div
        className={
          animate
            ? "overflow-hidden motion-reduce:overflow-x-auto"
            : "overflow-x-auto"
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
          <ul className="flex shrink-0 items-center">
            {names.map((rim) => (
              <li key={rim.id} className="shrink-0 pr-10">
                <Link
                  href={`/rims/${rim.slug}`}
                  className="block max-w-[24ch] truncate text-xl font-semibold text-muted transition-colors duration-150 hover:text-text focus-visible:text-text"
                >
                  {rim.name}
                </Link>
              </li>
            ))}
          </ul>
          {animate && (
            <ul
              aria-hidden="true"
              className="flex shrink-0 items-center motion-reduce:hidden"
            >
              {names.map((rim) => (
                <li key={`copy-${rim.id}`} className="shrink-0 pr-10">
                  <span className="block max-w-[24ch] truncate text-xl font-semibold text-muted">
                    {rim.name}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
