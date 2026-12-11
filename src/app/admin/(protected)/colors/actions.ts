"use server";

import { createColor as createColorAction, updateColor as updateColorAction, deleteColor as deleteColorAction, reorderColor as reorderColorAction } from "@/lib/admin/actions";

export async function createColor(formData: FormData) {
  return createColorAction(formData);
}

export async function updateColor(formData: FormData) {
  return updateColorAction(formData);
}

export async function deleteColor(formData: FormData) {
  return deleteColorAction(formData);
}

export async function reorderColor(formData: FormData) {
  return reorderColorAction(formData);
}
