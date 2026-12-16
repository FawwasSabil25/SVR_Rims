import Link from "next/link";
import CategoryFields from "./CategoryFields";
import { createCategory, updateCategory } from "./actions";

interface Category {
  id: string;
  name: string;
  description: string | null;
  sort_order: number;
}

export default function CategoryForm({
  category,
  nextSortOrder,
}: {
  category?: Category;
  nextSortOrder: number;
}) {
  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <h3 className="text-base font-semibold text-text">
        {category ? "Edit category" : "Add new category"}
      </h3>
      <form className="mt-4 space-y-4">
        {category && <input type="hidden" name="id" value={category.id} />}
        <CategoryFields
          idPrefix={category ? `edit-${category.id}` : "new-category"}
          defaultName={category?.name ?? ""}
          defaultDescription={category?.description ?? ""}
          defaultSortOrder={category?.sort_order ?? nextSortOrder}
        />
        <div className="flex gap-2">
          <button
            type="submit"
            formAction={category ? updateCategory : createCategory}
            className="admin-btn admin-btn-primary w-full"
          >
            {category ? "Save changes" : "Add Category"}
          </button>
          {category && (
            <Link href="/admin/categories" className="admin-btn admin-btn-secondary">
              Cancel
            </Link>
          )}
        </div>
      </form>
    </div>
  );
}
