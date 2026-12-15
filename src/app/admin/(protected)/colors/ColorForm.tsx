import { createColor, updateColor } from "./actions";

export default async function ColorForm({ colors }: { colors: Color[] }) {
  const [firstColor] = colors;

  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <h3 className="text-base font-semibold text-text">
        {firstColor ? "Rename color" : "Add new color"}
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
            placeholder="e.g., Silver"
            className="admin-input mt-1 block w-full"
            defaultValue={firstColor?.name ?? ""}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            formAction={firstColor ? updateColor : createColor}
            className="admin-btn admin-btn-primary"
          >
            {firstColor ? "Update" : "Add"}
          </button>
          {firstColor && (
            <button
              type="submit"
              formAction={createColor}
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

interface Color {
  id: string;
  name: string;
}
