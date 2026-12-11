import { createBrand, updateBrand } from "./actions";

export default function BrandForm({ brands }: { brands: Brand[] }) {
  const [firstBrand] = brands;

  return (
    <div className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="text-base font-semibold text-gray-900">
        {firstBrand ? "Rename brand" : "Add new brand"}
      </h3>
      <form className="mt-4 space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            maxLength={60}
            placeholder="e.g., Enkei"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
            defaultValue={firstBrand?.name ?? ""}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            formAction={firstBrand ? updateBrand : createBrand}
            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {firstBrand ? "Update" : "Add"}
          </button>
          {firstBrand && (
            <button
              type="button"
              formAction={createBrand}
              className="rounded-md bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200"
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
