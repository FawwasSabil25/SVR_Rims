"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Generic error message - do not reveal whether email exists
    // Return a promise that resolves to nothing to satisfy form action signature
    // but redirect happens only on success, so we don't need to handle error return
    // The form will show the error via a server action return pattern
    // For simplicity, we throw an error which Next.js handles
    throw new Error("Invalid login credentials");
  }

  redirect("/admin");
}
