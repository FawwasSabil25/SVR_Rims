"use client";

import { useActionState, useTransition, type FormEvent, type ReactNode } from "react";
import type { ActionResult } from "@/lib/action-result";

interface ActionFormProps {
  action: (formData: FormData) => Promise<ActionResult>;
  children: ReactNode;
  className?: string;
}

// Small forms in the admin lists: useActionState keeps the error inline, and the manual
// submit avoids React 19 resetting the row inputs after the action resolves.
export default function ActionForm({ action, children, className }: ActionFormProps) {
  const [state, formAction] = useActionState(
    (_prev: ActionResult | null, formData: FormData) => action(formData),
    null
  );
  const [isPending, startSubmit] = useTransition();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startSubmit(() => formAction(formData));
  };

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <form onSubmit={handleSubmit} className={className} aria-busy={isPending || undefined}>
        {children}
      </form>
      {state?.ok === false && (
        <p role="alert" className="admin-message admin-message-error max-w-[16rem] text-left text-xs">
          {state.error}
        </p>
      )}
    </div>
  );
}
