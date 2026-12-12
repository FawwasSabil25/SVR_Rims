import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getRimById, getRimTags, getBrands, getColors, getFinishes, getTags } from "@/lib/rims/query";
import { updateRim } from "@/lib/rims/actions";
import RimForm from "@/app/admin/(protected)/rims/RimForm";

interface RimData {
  id: string;
  slug: string;
  name: string;
  asset_id: string;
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
  const rimTagIds = await getRimTags(supabase, id);
  const [brands, colors, finishes, tags] = await Promise.all([
    getBrands(supabase),
    getColors(supabase),
    getFinishes(supabase),
    getTags(supabase),
  ]);

  const buildTags = rimTagIds.filter((tagId: string) =>
    tags.some((t: { id: string; kind: "build" | "style" }) => t.id === tagId && t.kind === "build")
  );
  const styleTags = rimTagIds.filter((tagId: string) =>
    tags.some((t: { id: string; kind: "build" | "style" }) => t.id === tagId && t.kind === "style")
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Edit Rim</h2>
        <p className="mt-1 text-sm text-gray-500">
          Update rim details and configuration.
        </p>
      </div>

      <div className="rounded-md border border-gray-200 bg-white p-6 shadow-sm">
        <RimForm
          initialData={{
            id: rim.id,
            name: rim.name,
            asset_id: rim.asset_id,
            slug: rim.slug,
            status: rim.status,
            color_id: rim.color_id,
            finish_id: rim.finish_id,
            brand_id: rim.brand_id,
            lugs_pattern: rim.lugs_pattern,
            construction: rim.construction,
            profile: rim.profile,
            build_tags: buildTags,
            style_tags: styleTags,
            image_key: rim.image_key,
            thumb_key: rim.thumb_key,
          }}
          brands={brands}
          colors={colors}
          finishes={finishes}
          tags={tags}
          action={updateRim}
        />
      </div>
    </div>
  );
}
