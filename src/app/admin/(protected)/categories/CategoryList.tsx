import Link from "next/link";
import DeleteButton from "../DeleteButton";
import ActionForm from "../ActionForm";
import { deleteCategory } from "./actions";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  rim_count: number;
}

export default function CategoryList({ categories }: { categories: Category[] }) {
  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
        <p className="text-sm text-muted">No categories yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="min-w-full divide-y divide-border">
        <thead className="bg-surface">
          <tr>
            <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Sort</th>
            <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Name</th>
            <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Description</th>
            <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Rims</th>
            <th className="whitespace-nowrap px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {categories.map((category) => (
            <tr key={category.id} className="hover:bg-surface">
              <td className="whitespace-nowrap px-6 py-4 text-sm text-muted">{category.sort_order}</td>
              <td className="px-6 py-4 text-sm font-medium text-text">
                {category.name}
                <span className="block text-xs font-normal text-muted">{category.slug}</span>
              </td>
              <td className="max-w-md px-6 py-4 text-sm text-muted">
                {category.description ?? "None"}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-muted">
                {category.rim_count} rim{category.rim_count === 1 ? "" : "s"}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-right">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Link
                    href={`/admin/categories?edit=${category.id}`}
                    className="admin-btn admin-btn-secondary"
                  >
                    Edit
                  </Link>
                  <ActionForm action={deleteCategory} className="inline">
                    <input type="hidden" name="id" />
                    <DeleteButton itemId={category.id} itemName={category.name} />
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
