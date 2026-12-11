import DeleteButton from "../DeleteButton";
import { deleteFinish, reorderFinish } from "./actions";

export default async function FinishList({ finishes }: { finishes: Finish[] }) {
  return (
    <div className="space-y-3">
      {finishes.map((finish) => (
        <div
          key={finish.id}
          className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 shadow-sm"
        >
          <div>
            <p className="font-medium text-gray-900">{finish.name}</p>
            <p className="text-xs text-gray-500">{finish.rim_count} rim{finish.rim_count === 1 ? "" : "s"}</p>
          </div>
          <div className="flex items-center gap-3">
            <form action={reorderFinish} className="flex items-center gap-2">
              <input
                type="hidden" name="id" value={finish.id}
              />
              <label className="text-xs text-gray-500">Order</label>
              <input
                type="number"
                name="sort_order"
                defaultValue={finish.sort_order}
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
            <form action={deleteFinish}>
              <input type="hidden" name="id" />
              <DeleteButton itemId={finish.id} itemName={finish.name} />
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}

interface Finish {
  id: string;
  name: string;
  sort_order: number;
  rim_count: number;
}
