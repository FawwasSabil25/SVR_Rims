"use client";

import { useEffect, useRef, useActionState, useTransition, type FormEvent } from "react";
import { createBrand, updateBrand } from "./actions";
import type { ActionResult } from "@/lib/action-result";

interface Brand {
  id: string;
  name: string;
}

export default function BrandForm({ brands }: { brands: Brand[] }) {
  const [firstBrand] = brands;
  const nameRef = useRef<HTMLInputElement>(null);
  const lastIntentRef = useRef<"update" | "create">("create");
  const seenFirstIdRef = useRef(firstBrand?.id);
  const [state, formAction] = useActionState(
    (_prev: ActionResult | null, formData: FormData) =>
      formData.get("intent") === "update" ? updateBrand(formData) : createBrand(formData),
    null
  );
  const [isPending, startSubmit] = useTransition();

  // Clear after a successful create and keep the box in sync when the first brand changes
  useEffect(() => {
    if (!nameRef.current) return;
    if (state?.ok && lastIntentRef.current === "create") {
      nameRef.current.value = "";
    } else if (firstBrand && firstBrand.id !== seenFirstIdRef.current) {
      nameRef.current.value = firstBrand.name;
    }
    seenFirstIdRef.current = firstBrand?.id;
  }, [state, firstBrand]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent = submitter?.value === "update" ? "update" : "create";
    lastIntentRef.current = intent;
    formData.set("intent", intent);
    startSubmit(() => formAction(formData));
  };

  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <h3 className="text-base font-semibold text-text">
        {firstBrand ? "Rename brand" : "Add new brand"}
      </h3>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4" aria-busy={isPending || undefined}>
        {firstBrand && <input type="hidden" name="id" value={firstBrand.id} />}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-text">
            Name
          </label>
          <input
            ref={nameRef}
            id="name"
            name="name"
            type="text"
            required
            maxLength={60}
            placeholder="e.g., Enkei"
            className="admin-input mt-1 block w-full"
            defaultValue={firstBrand?.name ?? ""}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            value={firstBrand ? "update" : "create"}
            className="admin-btn admin-btn-primary"
          >
            {firstBrand ? "Update" : "Add"}
          </button>
          {firstBrand && (
            <button
              type="submit"
              value="create"
              className="admin-btn admin-btn-secondary"
            >
              Add new
            </button>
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
