import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getBrands, getColors, getFinishes, getTags } from "@/lib/rims/query";
import { createRim } from "@/lib/rims/actions";
import RimForm from "@/app/admin/(protected)/rims/RimForm";

export default async function NewRimPage() {
  const { supabase } = await requireAdmin();

  const [brands, colors, finishes, tags] = await Promise.all([
    getBrands(supabase),
    getColors(supabase),
    getFinishes(supabase),
    getTags(supabase),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Add Rim</h2>
        <p className="mt-1 text-sm text-gray-500">
          Create a new rim to add to your collection.
        </p>
      </div>

      <div className="rounded-md border border-gray-200 bg-white p-6 shadow-sm">
        <RimForm
          brands={brands}
          colors={colors}
          finishes={finishes}
          tags={tags}
          action={createRim}
        />
      </div>
    </div>
  );
}
