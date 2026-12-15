import { createFinish, updateFinish } from "./actions";

export default async function FinishForm({ finishes }: { finishes: Finish[] }) {
  const [firstFinish] = finishes;

  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <h3 className="text-base font-semibold text-text">
        {firstFinish ? "Rename finish" : "Add new finish"}
      </h3>
      <form className="mt-4 space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-text">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            maxLength={60}
            placeholder="e.g., Chrome"
            className="admin-input mt-1 block w-full"
            defaultValue={firstFinish?.name ?? ""}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            formAction={firstFinish ? updateFinish : createFinish}
            className="admin-btn admin-btn-primary"
          >
            {firstFinish ? "Update" : "Add"}
          </button>
          {firstFinish && (
            <button
              type="submit"
              formAction={createFinish}
              className="admin-btn admin-btn-secondary"
            >
              Add new
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

interface Finish {
  id: string;
  name: string;
}
