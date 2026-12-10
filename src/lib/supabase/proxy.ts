import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function updateSession(request: Request) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: Parameters<NonNullable<Awaited<ReturnType<typeof cookies>>["set"]>>[2]) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // The `set` cookie method may throw if the cookie is too large.
            // In this case, you should check the size and only set if it's within limits.
          }
        },
        remove(name: string, options: Parameters<NonNullable<Awaited<ReturnType<typeof cookies>>["set"]>>[2]) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch {
            // The `remove` cookie method may throw if the cookie is too large.
            // In this case, you should check the size and only set if it's within limits.
          }
        },
      },
    }
  );

  // Refresh session if expired - required for Server Actions
  await supabase.auth.getUser();

  return request;
}
