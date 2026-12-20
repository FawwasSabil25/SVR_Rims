"use client";

import { useEffect } from "react";
import ThemeToggle from "@/components/catalog/ThemeToggle";

export default function ErrorComponent({ error }: { error: unknown }) {
  useEffect(() => {
    // Log only the generated digest, never raw error details
    const digest =
      error && typeof error === "object" && "digest" in error
        ? String((error as { digest?: unknown }).digest ?? "")
        : "";
    console.error("Admin login error", digest || "unknown");
  }, [error]);

  return (
    <div className="admin-shell relative flex min-h-full flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <div className="sm:mx-auto sm:w-full sm:max-w-sm rounded-xl border border-border bg-surface p-6">
        <h1 className="text-center text-2xl/9 font-bold tracking-tight text-text">
          Login failed
        </h1>
        <p className="admin-message admin-message-error mt-4">
          Something went wrong while signing in. Please try again.
        </p>
      </div>
    </div>
  );
}
