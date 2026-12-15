import { createBrand, updateBrand } from "./actions";

export default function BrandForm({ brands }: { brands: Brand[] }) {
  const [firstBrand] = brands;

  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <h3 className="text-base font-semibold text-text">
        {firstBrand ? "Rename brand" : "Add new brand"}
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
            placeholder="e.g., Enkei"
            className="admin-input mt-1 block w-full"
            defaultValue={firstBrand?.name ?? ""}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            formAction={firstBrand ? updateBrand : createBrand}
            className="admin-btn admin-btn-primary"
          >
            {firstBrand ? "Update" : "Add"}
          </button>
          {firstBrand && (
            <button
              type="submit"
              formAction={createBrand}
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

interface Brand {
  id: string;
  name: string;
}
