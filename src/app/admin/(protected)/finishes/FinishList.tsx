import DeleteButton from "../DeleteButton";
import ActionForm from "../ActionForm";
import { deleteFinish, reorderFinish } from "./actions";

export default async function FinishList({ finishes }: { finishes: Finish[] }) {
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
          {finishes.map((finish) => (
            <tr key={finish.id} className="hover:bg-surface">
              <td className="px-6 py-4 text-sm font-medium text-text">{finish.name}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-muted">
                {finish.rim_count} rim{finish.rim_count === 1 ? "" : "s"}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-right">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <ActionForm action={reorderFinish} className="flex items-center gap-2">
                    <input
                      type="hidden" name="id" value={finish.id}
                    />
                    <label className="text-xs text-muted">Order</label>
                    <input
                      type="number"
                      name="sort_order"
                      defaultValue={finish.sort_order}
                      className="admin-input w-20"
                      min={0}
                    />
                    <button
                      type="submit"
                      className="admin-btn admin-btn-secondary"
                    >
                      Save
                    </button>
                  </ActionForm>
                  <ActionForm action={deleteFinish} className="inline">
                    <input type="hidden" name="id" />
                    <DeleteButton itemId={finish.id} itemName={finish.name} />
                  </ActionForm>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface Finish {
  id: string;
  name: string;
  sort_order: number;
  rim_count: number;
}
