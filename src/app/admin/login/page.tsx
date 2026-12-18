import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { signIn } from "./actions";
import LoginForm from "./LoginForm";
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
        <LoginForm action={signIn} />
      </div>
    </div>
  );
}
