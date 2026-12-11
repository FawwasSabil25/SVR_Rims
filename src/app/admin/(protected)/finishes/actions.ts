"use server";

import { createFinish as createFinishAction, updateFinish as updateFinishAction, deleteFinish as deleteFinishAction, reorderFinish as reorderFinishAction } from "@/lib/admin/actions";

export async function createFinish(formData: FormData) {
  return createFinishAction(formData);
}

export async function updateFinish(formData: FormData) {
  return updateFinishAction(formData);
}

export async function deleteFinish(formData: FormData) {
  return deleteFinishAction(formData);
}

export async function reorderFinish(formData: FormData) {
  return reorderFinishAction(formData);
}
