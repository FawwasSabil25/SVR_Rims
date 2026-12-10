import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function proxy(request: NextRequest) {
  console.log("PROXY HIT", request.nextUrl.pathname);
  const supabase = await createClient();

  // Check if user is authenticated
  const { data: { user } } = await supabase.auth.getUser();

  // Redirect unauthenticated users from /admin/* (except /admin/login) to login
  // This is a convenience layer, not the security boundary
  if (request.nextUrl.pathname.startsWith("/admin")) {
    if (!user && request.nextUrl.pathname !== "/admin/login") {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next({
    request,
  });
}
