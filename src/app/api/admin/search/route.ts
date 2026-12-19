import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPublicUrl } from "@/lib/storage";
import { buildRimSearchOr, rimSearchPattern } from "@/lib/rims/search";

const MIN_LENGTH = 2;
const MAX_LENGTH = 100;
const LIMIT = 8;
const MAX_BRAND_MATCHES = 50;

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }

  const { data: isAdmin, error: isAdminError } = await supabase.rpc("is_admin");

  if (isAdminError || !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: NO_STORE });
  }

  const raw = new URL(request.url).searchParams.get("q") ?? "";
  const term = raw.trim().slice(0, MAX_LENGTH);

  if (term.length < MIN_LENGTH) {
    return NextResponse.json({ results: [] }, { headers: NO_STORE });
  }

  const pattern = rimSearchPattern(term);

  // Brand names live on a joined table, so collect matching brand ids first.
  const { data: brands, error: brandError } = await supabase
    .from("brands")
    .select("id")
    .ilike("name", pattern)
    .limit(MAX_BRAND_MATCHES);

  if (brandError) {
    return NextResponse.json({ error: "Search failed." }, { status: 500, headers: NO_STORE });
  }

  const brandIds = (brands ?? []).map((brand) => brand.id);

  const { data, error } = await supabase
    .from("rims")
    .select("id, name, status, thumb_key, brand:brands (name)")
    .or(buildRimSearchOr(term, brandIds))
    .order("name", { ascending: true })
    .limit(LIMIT);

  if (error) {
    return NextResponse.json({ error: "Search failed." }, { status: 500, headers: NO_STORE });
  }

  const results = (data ?? []).map((item) => {
    const brand = Array.isArray(item.brand) ? item.brand[0] : item.brand;
    return {
      id: item.id,
      name: item.name,
      status: item.status,
      brand_name: brand?.name ?? null,
      thumb_url: item.thumb_key ? getPublicUrl(item.thumb_key) : null,
    };
  });

  return NextResponse.json({ results }, { headers: NO_STORE });
}
