import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getRimById, getRimCategories, getBrands, getColors, getFinishes, getCategories } from "@/lib/rims/query";
import { updateRim } from "@/lib/rims/actions";
import RimForm from "@/app/admin/(protected)/rims/RimForm";

interface RimData {
  id: string;
  slug: string;
  name: string;
  asset_id: string;
  creator_name: string | null;
  status: "draft" | "published";
  color_id: string | null;
  finish_id: string | null;
  brand_id: string | null;
  lugs_pattern: string | null;
  construction: string | null;
  profile: string | null;
  image_key: string | null;
  thumb_key: string | null;
  created_at: string;
  updated_at: string;
}

export default async function EditRimPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const rim = (await getRimById(supabase, id)) as RimData;
  const categoryIds = await getRimCategories(supabase, id);
  const [brands, colors, finishes, categories] = await Promise.all([
    getBrands(supabase),
    getColors(supabase),
    getFinishes(supabase),
    getCategories(supabase),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text">Edit Rim</h2>
        <p className="mt-1 text-sm text-muted">
          Update rim details and configuration.
        </p>
      </div>

      <RimForm
        initialData={{
          id: rim.id,
          name: rim.name,
           asset_id: rim.asset_id,
          creator_name: rim.creator_name,
          slug: rim.slug,
          status: rim.status,
          color_id: rim.color_id,
          finish_id: rim.finish_id,
          brand_id: rim.brand_id,
          lugs_pattern: rim.lugs_pattern,
          construction: rim.construction,
          profile: rim.profile,
          category_ids: categoryIds,
          image_key: rim.image_key,
          thumb_key: rim.thumb_key,
        }}
        brands={brands}
        colors={colors}
        finishes={finishes}
        categories={categories}
        action={updateRim}
      />
    </div>
  );
}
