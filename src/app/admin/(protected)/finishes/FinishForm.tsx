"use client";

import { useEffect, useRef, useActionState, useTransition, type FormEvent } from "react";
import { createFinish, updateFinish } from "./actions";
import type { ActionResult } from "@/lib/action-result";

interface Finish {
  id: string;
  name: string;
}

export default function FinishForm({ finishes }: { finishes: Finish[] }) {
  const [firstFinish] = finishes;
  const nameRef = useRef<HTMLInputElement>(null);
  const lastIntentRef = useRef<"update" | "create">("create");
  const seenFirstIdRef = useRef(firstFinish?.id);
  const [state, formAction] = useActionState(
    (_prev: ActionResult | null, formData: FormData) =>
      formData.get("intent") === "update" ? updateFinish(formData) : createFinish(formData),
    null
  );
  const [isPending, startSubmit] = useTransition();

  // Clear after a successful create and keep the box in sync when the first finish changes
  useEffect(() => {
    if (!nameRef.current) return;
    if (state?.ok && lastIntentRef.current === "create") {
      nameRef.current.value = "";
    } else if (firstFinish && firstFinish.id !== seenFirstIdRef.current) {
      nameRef.current.value = firstFinish.name;
    }
    seenFirstIdRef.current = firstFinish?.id;
  }, [state, firstFinish]);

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
        {firstFinish ? "Rename finish" : "Add new finish"}
      </h3>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4" aria-busy={isPending || undefined}>
        {firstFinish && <input type="hidden" name="id" value={firstFinish.id} />}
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
            placeholder="e.g., Chrome"
            className="admin-input mt-1 block w-full"
            defaultValue={firstFinish?.name ?? ""}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            value={firstFinish ? "update" : "create"}
            className="admin-btn admin-btn-primary"
          >
            {firstFinish ? "Update" : "Add"}
          </button>
          {firstFinish && (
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
