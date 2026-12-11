import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function requireAdmin() {
  const supabase = await createClient();

  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/admin/login");
  }

  const { data: isAdmin, error: isAdminError } = await supabase.rpc("is_admin");

  if (isAdminError || !isAdmin) {
    redirect("/admin/login");
  }

  return { supabase, user };
}
