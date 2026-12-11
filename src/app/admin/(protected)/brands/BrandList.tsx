import DeleteButton from "../DeleteButton";
import { deleteBrand } from "./actions";

export default function BrandList({ brands }: { brands: Brand[] }) {
  if (brands.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 px-4 py-8 text-center">
        <p className="text-gray-500">No brands yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {brands.map((brand) => (
        <div
          key={brand.id}
          className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 shadow-sm"
        >
          <div>
            <p className="font-medium text-gray-900">{brand.name}</p>
            <p className="text-xs text-gray-500">{brand.rim_count} rim{brand.rim_count === 1 ? "" : "s"}</p>
          </div>
          <form action={deleteBrand}>
            <input type="hidden" name="id" />
            <DeleteButton itemId={brand.id} itemName={brand.name} />
          </form>
        </div>
      ))}
    </div>
  );
}

interface Brand {
  id: string;
  name: string;
  rim_count: number;
}
