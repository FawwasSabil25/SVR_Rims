import DeleteButton from "../DeleteButton";
import ActionForm from "../ActionForm";
import { deleteBrand } from "./actions";

export default function BrandList({ brands }: { brands: Brand[] }) {
  if (brands.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
        <p className="text-sm text-muted">No brands yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="min-w-full divide-y divide-border">
        <thead className="bg-surface">
          <tr>
            <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Name</th>
            <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Rims</th>
            <th className="whitespace-nowrap px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {brands.map((brand) => (
            <tr key={brand.id} className="hover:bg-surface">
              <td className="px-6 py-4 text-sm font-medium text-text">{brand.name}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-muted">
                {brand.rim_count} rim{brand.rim_count === 1 ? "" : "s"}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-right">
                <ActionForm action={deleteBrand} className="inline">
                  <input type="hidden" name="id" />
                  <DeleteButton itemId={brand.id} itemName={brand.name} />
                </ActionForm>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface Brand {
  id: string;
  name: string;
  rim_count: number;
}
