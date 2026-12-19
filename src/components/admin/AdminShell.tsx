"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/catalog/ThemeToggle";
import { signOut } from "@/app/admin/logout/actions";

type NavItem = { name: string; href: string; badge?: string };
type NavGroup = { label: string; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    label: "MENU",
    items: [
      { name: "Dashboard", href: "/admin" },
      { name: "Rims", href: "/admin/rims" },
    ],
  },
  {
    label: "CATALOG DATA",
    items: [
      { name: "Brands", href: "/admin/brands" },
      { name: "Colors", href: "/admin/colors" },
      { name: "Finishes", href: "/admin/finishes" },
      { name: "Categories", href: "/admin/categories" },
    ],
  },
  {
    label: "SOON",
    items: [{ name: "Users", href: "/admin/users", badge: "Coming soon" }],
  },
];

function pageTitle(pathname: string): string {
  if (pathname === "/admin") return "Dashboard";
  if (pathname === "/admin/rims") return "Rims";
  if (pathname === "/admin/rims/new") return "Add Rim";
  if (/^\/admin\/rims\/[^/]+\/edit$/.test(pathname)) return "Edit Rim";
  if (pathname === "/admin/brands") return "Brands";
  if (pathname === "/admin/colors") return "Colors";
  if (pathname === "/admin/finishes") return "Finishes";
  if (pathname === "/admin/categories") return "Categories";
  if (pathname === "/admin/users") return "Users";
  return "Admin";
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarContent({
  pathname,
  email,
  onNavigate,
  onClose,
}: {
  pathname: string;
  email?: string;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-4">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="min-w-0 rounded-md transition-colors duration-150 hover:text-accent"
        >
          <span className="block truncate text-sm font-bold tracking-tight text-text">
            SVR Rims
          </span>
          <span className="block text-xs text-muted">Admin</span>
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-md border border-border text-muted transition-colors duration-150 hover:border-border-hover hover:text-text"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>

      <nav aria-label="Admin" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
              {group.label}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-[44px] items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm transition-colors duration-150 ${
                        active
                          ? "border-accent bg-accent-surface font-semibold text-accent"
                          : "border-transparent text-muted hover:border-border hover:bg-bg hover:text-text"
                      }`}
                    >
                      <span className="min-w-0 truncate">{item.name}</span>
                      {item.badge && (
                        <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-muted">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        {email && (
          <p
            className="mb-2 truncate px-3 text-xs text-muted"
            title={email}
          >
            {email}
          </p>
        )}
        <Link
          href="/"
          onClick={onNavigate}
          className="flex min-h-[44px] items-center rounded-md border border-transparent px-3 text-sm font-medium text-muted transition-colors duration-150 hover:border-border hover:bg-bg hover:text-text"
        >
          View site
        </Link>
      </div>
    </div>
  );
}

export default function AdminShell({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [drawer, setDrawer] = useState<{
    path: string;
    closing: boolean;
  } | null>(null);
  // A route change closes the drawer without needing a state-sync effect.
  const drawerOpen = drawer !== null && drawer.path === pathname;
  const drawerClosing = drawerOpen && drawer.closing;
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const openDrawer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setDrawer({ path: pathname, closing: false });
  }, [pathname]);

  const closeDrawer = useCallback(
    (restoreFocus = true) => {
      if (!drawerOpen || drawerClosing) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setDrawer(null);
        if (restoreFocus) menuButtonRef.current?.focus();
        return;
      }
      setDrawer({ path: pathname, closing: true });
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setDrawer(null);
        if (restoreFocus) menuButtonRef.current?.focus();
      }, 180);
    },
    [drawerOpen, drawerClosing, pathname]
  );

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Lock page scroll, move focus into the drawer, trap Tab, and close on Escape.
  useEffect(() => {
    if (!drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = drawerRef.current;
    const firstFocusable = panel?.querySelector<HTMLElement>(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    firstFocusable?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  const title = pageTitle(pathname);

  return (
    <div className="admin-shell flex min-h-screen">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-accent-text"
      >
        Skip to main content
      </a>

      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-60 md:flex-col md:border-r md:border-border md:bg-surface">
        <SidebarContent pathname={pathname} email={email} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col md:pl-60">
        <header className="sticky top-0 z-20 border-b border-border bg-surface">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 md:px-6">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={openDrawer}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls="admin-mobile-drawer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-border text-muted transition-colors duration-150 hover:border-border-hover hover:text-text md:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>

            <h1 className="min-w-0 flex-1 truncate text-lg font-bold tracking-tight text-text">
              {title}
            </h1>

            <ThemeToggle />

            <div className="flex w-full min-w-0 items-center justify-between gap-2 sm:w-auto sm:justify-start">
              <span
                className="min-w-0 truncate text-xs text-muted sm:max-w-[10rem] lg:max-w-[14rem]"
                title={email}
              >
                {email}
              </span>
              <form action={signOut}>
                <button
                  type="submit"
                  className="admin-btn admin-btn-secondary whitespace-nowrap"
                >
                  Sign out
                </button>
              </form>
            </div>

            <div className="w-full" role="search">
              <label htmlFor="admin-search" className="sr-only">
                Search rims
              </label>
              <input
                id="admin-search"
                type="search"
                disabled
                placeholder="Search rims by name, brand, or Asset ID"
                className="admin-input w-full"
              />
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none flex select-none flex-col gap-0.5"
          >
            <div className="h-[3px] bg-[var(--stripe-1)]" />
            <div className="h-[3px] bg-[var(--stripe-2)]" />
            <div className="h-[3px] bg-[var(--stripe-3)]" />
          </div>
        </header>

        <main
          id="admin-main"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 md:px-6 md:py-8"
        >
          {children}
        </main>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => closeDrawer()}
            data-closing={drawerClosing ? "true" : undefined}
            className="admin-drawer-backdrop absolute inset-0 cursor-pointer"
          />
          <div
            ref={drawerRef}
            id="admin-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Admin menu"
            data-closing={drawerClosing ? "true" : undefined}
            className="admin-drawer-panel absolute inset-y-0 left-0 flex w-[min(17rem,85vw)] flex-col border-r border-border bg-surface"
          >
            <SidebarContent
              pathname={pathname}
              email={email}
              onClose={() => closeDrawer()}
              onNavigate={() => setDrawer(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
