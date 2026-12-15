import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { signIn } from "./actions";
import ThemeToggle from "@/components/catalog/ThemeToggle";



export default async function LoginPage() {
  const supabase = await createClient();

  // If user is already signed in as an admin, redirect to /admin
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    // Check if user is an admin using RPC (bypasses RLS on admins table)
    const { data: isAdmin, error: isAdminError } = await supabase.rpc("is_admin");

    if (!isAdminError && isAdmin) {
      redirect("/admin");
    }
  }

  return (
    <div className="admin-shell relative flex min-h-full flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <h2 className="text-center text-2xl/9 font-bold tracking-tight text-text">
          Sign in to your admin account
        </h2>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-sm">
        <form action={signIn} className="space-y-6 rounded-xl border border-border bg-surface p-6">
          <div>
            <label htmlFor="email" className="block text-sm/6 font-medium text-text">
              Email address
            </label>
            <div className="mt-2">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="admin-input w-full"
                placeholder="admin@example.com"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="block text-sm/6 font-medium text-text">
                Password
              </label>
            </div>
            <div className="mt-2">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="admin-input w-full"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="admin-btn admin-btn-primary w-full"
            >
              Sign in
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
