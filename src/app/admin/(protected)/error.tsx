"use client";

import { useEffect } from "react";

export default function AdminError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Log only the action name and the generated digest, never raw error details
    const digest =
      error && typeof error === "object" && "digest" in error
        ? String((error as { digest?: unknown }).digest ?? "")
        : "";
    console.error("Admin page error", digest || "unknown");
  }, [error]);

  return (
    <div role="alert" className="rounded-xl border border-border bg-surface p-4 sm:p-6">
      <h3 className="text-base/6 font-semibold text-text">Something went wrong</h3>
      <p className="mt-1 text-sm/6 text-muted">
        This admin page could not be loaded. Check your connection and try again.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="admin-btn admin-btn-primary mt-4"
      >
        Try again
      </button>
    </div>
  );
}
