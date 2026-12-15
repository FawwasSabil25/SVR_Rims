import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

type SiteNavProps = {
  rimCount: number;
  brandCount: number;
  current?: "home" | "catalog";
};

export default function SiteNav({ rimCount, brandCount, current }: SiteNavProps) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 top-4 z-40 mx-auto flex w-[calc(100%-48px)] items-center justify-between gap-2 rounded-full border border-border bg-bg/85 px-2 py-2 backdrop-blur-md md:w-[calc(100%-80px)] md:gap-0 md:px-3"
    >
      <Link
        href="/"
        className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full pl-0 pr-0 text-text transition-colors duration-150 hover:text-muted md:gap-3 md:pl-1 md:pr-3"
      >
        <span
          aria-hidden="true"
          className="grid h-9 w-9 place-items-center rounded-full border border-border font-mono text-[10px] font-bold tracking-tight"
        >
          SVR
        </span>
        <span className="sr-only text-sm font-bold uppercase tracking-[0.14em] sm:not-sr-only">severe.</span>
      </Link>
      <div className="hidden items-center gap-3 md:flex">
        <span className="text-base font-bold uppercase tracking-tight text-text">All Rims</span>
        <span className="rounded-full border border-border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
          {rimCount} Rims
        </span>
        <span className="rounded-full border border-border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
          {brandCount} Brands
        </span>
      </div>
      <div className="flex items-center gap-1 md:gap-2">
        <Link
          href="/"
          aria-current={current === "home" ? "page" : undefined}
          className={`inline-flex min-h-[44px] items-center rounded-full px-3 text-sm font-semibold transition-colors duration-150 md:px-4 ${
            current === "home" ? "bg-text text-bg" : "text-muted hover:text-text"
          }`}
        >
          Home
        </Link>
        <Link
          href="/catalog"
          aria-current={current === "catalog" ? "page" : undefined}
          className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-semibold transition-colors duration-150 md:px-5 ${
            current === "catalog"
              ? "bg-text text-bg hover:opacity-90"
              : "border border-border text-muted hover:border-muted/40 hover:text-text"
          }`}
        >
          Catalog
        </Link>
        <ThemeToggle />
      </div>
    </nav>
  );
}
