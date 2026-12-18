"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import type { ActionResult } from "@/lib/action-result";

interface LoginFormProps {
  action: (formData: FormData) => Promise<ActionResult>;
}

export default function LoginForm({ action }: LoginFormProps) {
  const [state, formAction] = useActionState(
    (_prev: ActionResult | null, formData: FormData) => action(formData),
    null
  );
  const [isPending, startSubmit] = useTransition();

  // Manual submit keeps the typed email and password when the sign-in fails
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startSubmit(() => formAction(formData));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-border bg-surface p-6"
      aria-busy={isPending || undefined}
    >
      <div>
        <label htmlFor="email" className="block text-sm/6 font-medium text-text">
          Email address
        </label>
        <div className="mt-2">
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="admin-input w-full"
            placeholder="admin@example.com"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="block text-sm/6 font-medium text-text">
            Password
          </label>
        </div>
        <div className="mt-2">
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="admin-input w-full"
          />
        </div>
      </div>

      {state?.ok === false && (
        <p role="alert" className="admin-message admin-message-error">
          {state.error}
        </p>
      )}

      <div>
        <button
          type="submit"
          className="admin-btn admin-btn-primary w-full"
        >
          Sign in
        </button>
      </div>
    </form>
  );
}
