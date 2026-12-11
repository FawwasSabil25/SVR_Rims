"use server";

import { createTag as createTagAction, updateTag as updateTagAction, deleteTag as deleteTagAction } from "@/lib/admin/actions";

export async function createTag(formData: FormData) {
  return createTagAction(formData);
}

export async function updateTag(formData: FormData) {
  return updateTagAction(formData);
}

export async function deleteTag(formData: FormData) {
  return deleteTagAction(formData);
}
