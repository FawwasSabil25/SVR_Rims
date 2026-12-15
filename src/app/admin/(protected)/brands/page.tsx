import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getBrands } from "@/lib/admin/query";
import BrandForm from "./BrandForm";
import BrandList from "./BrandList";

export default async function BrandsPage() {
  const { supabase } = await requireAdmin();
  const { brands } = await getBrands(supabase);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text">Brands</h2>
        <p className="mt-1 text-sm text-muted">Manage rim brands.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="min-w-0 md:col-span-2">
          <BrandList brands={brands} />
        </div>
        <div>
          <BrandForm brands={brands} />
        </div>
      </div>
    </div>
  );
}
