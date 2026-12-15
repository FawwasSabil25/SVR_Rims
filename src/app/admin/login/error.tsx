"use client";

import ThemeToggle from "@/components/catalog/ThemeToggle";

export default function ErrorComponent({ error }: { error: { message: string } }) {
  return (
    <div className="admin-shell relative flex min-h-full flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <div className="sm:mx-auto sm:w-full sm:max-w-sm rounded-xl border border-border bg-surface p-6">
        <h2 className="text-center text-2xl/9 font-bold tracking-tight text-text">
          Login failed
        </h2>
        <p className="admin-message admin-message-error mt-4">{error.message}</p>
      </div>
    </div>
  );
}
