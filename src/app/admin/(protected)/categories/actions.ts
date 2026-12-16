"use server";

import { createCategory as createCategoryAction, updateCategory as updateCategoryAction, deleteCategory as deleteCategoryAction } from "@/lib/admin/actions";

export async function createCategory(formData: FormData) {
  return createCategoryAction(formData);
}

export async function updateCategory(formData: FormData) {
  return updateCategoryAction(formData);
}

export async function deleteCategory(formData: FormData) {
  return deleteCategoryAction(formData);
}
