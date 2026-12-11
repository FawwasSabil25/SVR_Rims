import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getFinishes } from "@/lib/admin/query";
import FinishForm from "./FinishForm";
import FinishList from "./FinishList";

export default async function FinishesPage() {
  const { supabase } = await requireAdmin();
  const { finishes } = await getFinishes(supabase);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Finishes</h2>
        <p className="mt-1 text-sm text-gray-500">Manage rim finishes and sort order.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <FinishList finishes={finishes} />
        </div>
        <div>
          <FinishForm finishes={finishes} />
        </div>
      </div>
    </div>
  );
}
