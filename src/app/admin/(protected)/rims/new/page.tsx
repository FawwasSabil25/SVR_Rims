import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getBrands, getColors, getFinishes, getCategories } from "@/lib/rims/query";
import { createRim } from "@/lib/rims/actions";
import RimForm from "@/app/admin/(protected)/rims/RimForm";

export default async function NewRimPage() {
  const { supabase } = await requireAdmin();

  const [brands, colors, finishes, categories] = await Promise.all([
    getBrands(supabase),
    getColors(supabase),
    getFinishes(supabase),
    getCategories(supabase),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text">Add Rim</h2>
        <p className="mt-1 text-sm text-muted">
          Create a new rim to add to your collection.
        </p>
      </div>

      <RimForm
        brands={brands}
        colors={colors}
        finishes={finishes}
        categories={categories}
        action={createRim}
      />
    </div>
  );
}
