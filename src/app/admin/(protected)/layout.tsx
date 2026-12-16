import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { signOut } from "@/app/admin/logout/actions";
import type { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "@/components/catalog/ThemeToggle";

export const dynamic = "force-dynamic";

// Protected route group — this layout wraps admin dashboard only
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

const navGroups = [
  {
    label: "Overview",
    items: [{ name: "Dashboard", href: "/admin" }],
  },
  {
    label: "Catalog",
    items: [{ name: "Rims", href: "/admin/rims" }],
  },
  {
    label: "Master data",
    items: [
      { name: "Brands", href: "/admin/brands" },
      { name: "Colors", href: "/admin/colors" },
      { name: "Finishes", href: "/admin/finishes" },
      { name: "Categories", href: "/admin/categories" },
    ],
  },
];

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  // Check if user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/admin/login");
  }

  // Check if user is an admin using RPC (bypasses RLS on admins table)
  const { data: isAdmin, error: isAdminError } = await supabase.rpc("is_admin");

  if (isAdminError || !isAdmin) {
    redirect("/admin/login");
  }

  return (
    <div className="admin-shell flex min-h-screen flex-col">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-accent-text"
      >
        Skip to main content
      </a>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6">
          <h1 className="text-lg font-bold tracking-tight text-text">
            Admin Dashboard
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <nav aria-label="Admin" className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {navGroups.map((group) => (
                <div key={group.label} className="flex flex-wrap items-center gap-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    {group.label}
                  </span>
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="inline-flex min-h-[40px] items-center rounded-md px-3 text-sm font-semibold text-muted transition-colors duration-150 hover:bg-bg hover:text-text"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              ))}
            </nav>
            <ThemeToggle />
            <form action={signOut}>
              <button
                type="submit"
                className="admin-btn admin-btn-primary"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none flex select-none flex-col gap-0.5">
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
  );
}
