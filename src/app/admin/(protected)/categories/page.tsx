import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getCategories } from "@/lib/admin/query";
import CategoryForm from "./CategoryForm";
import CategoryList from "./CategoryList";

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams?: Promise<{ edit?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { categories } = await getCategories(supabase);
  const params = searchParams ? await searchParams : undefined;
  const editing = params?.edit
    ? categories.find((category) => category.id === params.edit)
    : undefined;
  const nextSortOrder =
    categories.reduce((max, category) => Math.max(max, category.sort_order), 0) + 1;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text">Categories</h2>
        <p className="mt-1 text-sm text-muted">Manage rim categories and sort order.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="min-w-0 md:col-span-2">
          <CategoryList categories={categories} />
        </div>
        <div>
          <CategoryForm
            key={editing?.id ?? "new"}
            category={editing}
            nextSortOrder={nextSortOrder}
          />
        </div>
      </div>
    </div>
  );
}
