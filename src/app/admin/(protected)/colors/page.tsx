import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getColors } from "@/lib/admin/query";
import ColorForm from "./ColorForm";
import ColorList from "./ColorList";

export default async function ColorsPage() {
  const { supabase } = await requireAdmin();
  const { colors } = await getColors(supabase);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text">Colors</h2>
        <p className="mt-1 text-sm text-muted">Manage rim colors and sort order.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="min-w-0 md:col-span-2">
          <ColorList colors={colors} />
        </div>
        <div>
          <ColorForm colors={colors} />
        </div>
      </div>
    </div>
  );
}
