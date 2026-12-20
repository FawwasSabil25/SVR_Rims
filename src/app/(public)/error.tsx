"use client";

import { useEffect } from "react";

export default function PublicError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Log only the generated digest, never raw error details
    const digest =
      error && typeof error === "object" && "digest" in error
        ? String((error as { digest?: unknown }).digest ?? "")
        : "";
    console.error("Public page error", digest || "unknown");
  }, [error]);

  return (
    <div className="catalog-shell flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
      <div role="alert" className="max-w-md">
        <h1 className="display-heading text-[32px] tracking-tight text-text">
          Something went wrong
        </h1>
        <p className="mt-3 text-base text-muted">
          This page could not be loaded. Check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
