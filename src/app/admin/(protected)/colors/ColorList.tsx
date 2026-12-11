import DeleteButton from "../DeleteButton";
import { deleteColor, reorderColor } from "./actions";

export default async function ColorList({ colors }: { colors: Color[] }) {
  return (
    <div className="space-y-3">
      {colors.map((color) => (
        <div
          key={color.id}
          className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 shadow-sm"
        >
          <div>
            <p className="font-medium text-gray-900">{color.name}</p>
            <p className="text-xs text-gray-500">{color.rim_count} rim{color.rim_count === 1 ? "" : "s"}</p>
          </div>
          <div className="flex items-center gap-3">
            <form action={reorderColor} className="flex items-center gap-2">
              <input
                type="hidden" name="id" value={color.id}
              />
              <label className="text-xs text-gray-500">Order</label>
              <input
                type="number"
                name="sort_order"
                defaultValue={color.sort_order}
                className="w-16 rounded border border-gray-300 px-2 py-1 text-sm"
                min={0}
              />
              <button
                type="submit"
                className="rounded bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200"
              >
                Save
              </button>
            </form>
            <form action={deleteColor}>
              <input type="hidden" name="id" />
              <DeleteButton itemId={color.id} itemName={color.name} />
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}

interface Color {
  id: string;
  name: string;
  sort_order: number;
  rim_count: number;
}
