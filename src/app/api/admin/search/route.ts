import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPublicUrl } from "@/lib/storage";

const MIN_LENGTH = 2;
const MAX_LENGTH = 100;
const LIMIT = 8;
const MAX_BRAND_MATCHES = 50;

// Escape LIKE wildcards so a query containing % or _ matches those characters literally.
function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

// PostgREST quoted filter values escape backslashes and double quotes.
function quoteFilterValue(value: string) {
  return `"${value.replace(/[\\"]/g, (char) => `\\${char}`)}"`;
}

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

  const pattern = `%${escapeLike(term)}%`;

  // Brand names live on a joined table, so collect matching brand ids first.
  const { data: brands, error: brandError } = await supabase
    .from("brands")
    .select("id")
    .ilike("name", pattern)
    .limit(MAX_BRAND_MATCHES);

  if (brandError) {
    return NextResponse.json({ error: "Search failed." }, { status: 500, headers: NO_STORE });
  }

  const quoted = quoteFilterValue(pattern);
  const conditions = [`name.ilike.${quoted}`, `asset_id.ilike.${quoted}`];

  const brandIds = (brands ?? []).map((brand) => brand.id);
  if (brandIds.length > 0) {
    conditions.push(`brand_id.in.(${brandIds.join(",")})`);
  }

  const { data, error } = await supabase
    .from("rims")
    .select("id, name, status, thumb_key, brand:brands (name)")
    .or(conditions.join(","))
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
