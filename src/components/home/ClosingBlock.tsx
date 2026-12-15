import Link from "next/link";

export default function ClosingBlock() {
  return (
    <section className="catalog-bleed flex flex-col items-start gap-6 border-t border-border bg-band px-[calc((100vw_-_100%)/2)] py-10 md:flex-row md:items-center md:justify-between">
      <p className="max-w-[720px] text-[clamp(1.5rem,2.4vw,2.5rem)] font-bold leading-tight tracking-[-0.02em] text-text">
        The full rim collection is in the catalog, with every Asset ID ready for you to grab.
      </p>
      <Link
        href="/catalog"
        className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-transparent bg-accent px-6 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90"
      >
        Browse catalog
      </Link>
    </section>
  );
}
