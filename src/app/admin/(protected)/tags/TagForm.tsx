import { createTag } from "./actions";

export default function TagForm() {
  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <h3 className="text-base font-semibold text-text">Add new tag</h3>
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
            placeholder="e.g., Track"
            className="admin-input mt-1 block w-full"
          />
        </div>
        <div>
          <label htmlFor="kind" className="block text-sm font-medium text-text">
            Kind
          </label>
          <select
            id="kind"
            name="kind"
            className="admin-input mt-1 block w-full"
          >
            <option value="build">Build</option>
            <option value="style">Style</option>
          </select>
        </div>
        <div>
          <button
            type="submit"
            formAction={createTag}
            className="admin-btn admin-btn-primary w-full"
          >
            Add Tag
          </button>
        </div>
      </form>
    </div>
  );
}
