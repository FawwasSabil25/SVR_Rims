"use client";

import { useState, useTransition, type KeyboardEvent } from "react";
import type { QuickAddResult } from "@/lib/admin/actions";

interface QuickAddProps {
  label: string;
  add: (name: string) => Promise<QuickAddResult>;
  onAdded: (item: { id: string; name: string }) => void;
}

// Sits inside the rim form, so there is no <form> here and every button is type="button".
// Enter is intercepted before the browser can submit the rim form.
export default function QuickAdd({ label, add, onAdded }: QuickAddProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSave] = useTransition();

  const close = () => {
    setOpen(false);
    setName("");
    setError(null);
  };

  const save = () => {
    const trimmed = name.trim();

    if (!trimmed) {
      setError("Name must be 1–60 characters.");
      return;
    }

    startSave(async () => {
      const result = await add(trimmed);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      onAdded(result.item);
      close();
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      save();
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-50"
      >
        + Add
      </button>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={name}
          maxLength={60}
          autoFocus
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`New ${label.toLowerCase()}`}
          aria-label={`New ${label.toLowerCase()}`}
          className="w-40 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
        />
        <button
          type="button"
          onClick={save}
          disabled={isSaving}
          className="rounded-md bg-indigo-600 px-2 py-1 text-xs font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={close}
          disabled={isSaving}
          className="rounded-md bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
