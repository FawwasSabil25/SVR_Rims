"use client";

import Link from "next/link";
import { useActionState, useTransition, type FormEvent } from "react";
import CategoryFields from "./CategoryFields";
import { createCategory, updateCategory } from "./actions";
import type { ActionResult } from "@/lib/action-result";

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
  const [state, formAction] = useActionState(
    (_prev: ActionResult | null, formData: FormData) =>
      category ? updateCategory(formData) : createCategory(formData),
    null
  );
  const [isPending, startSubmit] = useTransition();

  // Manual submit keeps CategoryFields mounted with the typed name, description and order
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startSubmit(() => formAction(formData));
  };

  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <h3 className="text-base font-semibold text-text">
        {category ? "Edit category" : "Add new category"}
      </h3>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4" aria-busy={isPending || undefined}>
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
        {state?.ok === false && (
          <p role="alert" className="admin-message admin-message-error">
            {state.error}
          </p>
        )}
      </form>
    </div>
  );
}
