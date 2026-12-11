"use server";

import { createBrand as createBrandAction, updateBrand as updateBrandAction, deleteBrand as deleteBrandAction } from "@/lib/admin/actions";

export async function createBrand(formData: FormData) {
  return createBrandAction(formData);
}

export async function updateBrand(formData: FormData) {
  return updateBrandAction(formData);
}

export async function deleteBrand(formData: FormData) {
  return deleteBrandAction(formData);
}
