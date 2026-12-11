import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { signOut } from "@/app/admin/logout/actions";
import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-dynamic";

// Protected route group — this layout wraps admin dashboard only
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

const navItems = [
  { name: "Dashboard", href: "/admin" },
  { name: "Brands", href: "/admin/brands" },
  { name: "Colors", href: "/admin/colors" },
  { name: "Finishes", href: "/admin/finishes" },
  { name: "Tags", href: "/admin/tags" },
  { name: "Rims", href: "/admin/rims" },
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
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h1 className="text-xl font-semibold text-gray-900">
              Admin Dashboard
            </h1>
            <nav className="flex flex-wrap gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                >
                  {item.name}
                </Link>
              ))}
            </nav>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
