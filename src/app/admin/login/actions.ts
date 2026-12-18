"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/lib/action-result";

export async function signIn(formData: FormData): Promise<ActionResult> {
  const emailValue = formData.get("email");
  const passwordValue = formData.get("password");
  const email = typeof emailValue === "string" ? emailValue.trim() : "";
  const password = typeof passwordValue === "string" ? passwordValue : "";

  if (!email || !password) {
    return { ok: false, error: "Enter your email and password." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      // Generic message - do not reveal whether email exists
      console.error(`Admin action failed: signIn (${error.status ?? ""})`);
      return { ok: false, error: "Invalid login credentials" };
    }
  } catch {
    console.error("Admin action failed: signIn");
    return { ok: false, error: "Could not sign in. Check your connection and try again." };
  }

  redirect("/admin");
}
