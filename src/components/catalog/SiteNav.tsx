import Link from "next/link";
import NavPillHighlighter from "./NavPillHighlighter";
import ThemeToggle from "./ThemeToggle";

type SiteNavProps = {
  rimCount: number;
  brandCount: number;
  current?: "home" | "categories" | "catalog";
};

export default function SiteNav({ rimCount, brandCount, current }: SiteNavProps) {
  return (
    <nav
      aria-label="Main"
      className="site-nav fixed inset-x-0 top-4 z-40 mx-auto flex w-[calc(100%-16px)] items-center justify-between gap-1 rounded-full bg-nav-bg px-2 py-2 backdrop-blur-md md:w-[calc(100%-80px)] md:gap-0 md:px-3"
    >
      <Link
        href="/"
        className="inline-flex min-h-[44px] shrink-0 items-center rounded-full pl-0 pr-0 text-nav-text transition-colors duration-150 hover:text-nav-muted md:pl-1 md:pr-3"
      >
        <span className="text-sm font-bold uppercase tracking-[0.14em]">SEVERE.</span>
      </Link>
      <div className="hidden items-center gap-3 lg:flex">
        <span className="text-base font-bold uppercase tracking-tight text-nav-text">All Rims</span>
        <span className="rounded-full border border-nav-border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-nav-muted">
          {rimCount} Rims
        </span>
        <span className="rounded-full border border-nav-border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-nav-muted">
          {brandCount} Brands
        </span>
      </div>
      <div className="flex items-center gap-0.5 md:gap-2">
        <NavPillHighlighter className="relative flex items-center gap-0.5 md:gap-2">
          <Link
            href="/"
            aria-current={current === "home" ? "page" : undefined}
            className={`site-nav-pill inline-flex min-h-[44px] items-center rounded-full border px-1 text-[13px] font-semibold transition-colors duration-150 md:px-4 md:text-sm ${
              current === "home"
                ? "border-nav-active-bg bg-nav-active-bg text-nav-active-text"
                : "border-nav-border text-nav-text hover:border-nav-text"
            }`}
          >
            Home
          </Link>
          <Link
            href="/categories"
            aria-current={current === "categories" ? "page" : undefined}
            className={`site-nav-pill inline-flex min-h-[44px] items-center rounded-full border px-1 text-[13px] font-semibold transition-colors duration-150 md:px-4 md:text-sm ${
              current === "categories"
                ? "border-nav-active-bg bg-nav-active-bg text-nav-active-text hover:opacity-90"
                : "border-nav-border text-nav-text hover:border-nav-text"
            }`}
          >
            Categories
          </Link>
          <Link
            href="/catalog"
            aria-current={current === "catalog" ? "page" : undefined}
            className={`site-nav-pill inline-flex min-h-[44px] items-center rounded-full border px-1 text-[13px] font-semibold transition-colors duration-150 md:px-5 md:text-sm ${
              current === "catalog"
                ? "border-nav-active-bg bg-nav-active-bg text-nav-active-text hover:opacity-90"
                : "border-nav-border text-nav-text hover:border-nav-text"
            }`}
          >
            Catalog
          </Link>
        </NavPillHighlighter>
        <ThemeToggle variant="nav" />
      </div>
    </nav>
  );
}
