"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type SearchResult = {
  id: string;
  name: string;
  status: string;
  brand_name: string | null;
  thumb_url: string | null;
};

const MIN_LENGTH = 2;
const DEBOUNCE_MS = 250;

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return target.closest("input, textarea, select, [contenteditable='true']") !== null;
}

export default function AdminSearch() {
  const router = useRouter();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchedQuery, setSearchedQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmed = query.trim();
  const hasQuery = trimmed.length >= MIN_LENGTH;
  const visibleResults = searchedQuery === trimmed ? results : [];

  function resetSearch() {
    setQuery("");
    setResults([]);
    setSearchedQuery("");
    setLoading(false);
    setOpen(false);
    setActiveIndex(-1);
  }

  function handleChange(value: string) {
    setQuery(value);
    setActiveIndex(-1);
    setOpen(true);
    if (value.trim().length < MIN_LENGTH) {
      setResults([]);
      setSearchedQuery("");
      setLoading(false);
    }
  }

  // Debounced fetch for the current query. Cleanup aborts stale requests.
  useEffect(() => {
    const term = query.trim();
    if (term.length < MIN_LENGTH) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/admin/search?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) {
          setResults([]);
          setSearchedQuery(term);
          return;
        }
        const body = (await response.json()) as { results?: SearchResult[] };
        setResults(Array.isArray(body.results) ? body.results : []);
        setSearchedQuery(term);
        setOpen(true);
      } catch {
        if (!controller.signal.aborted) {
          setResults([]);
          setSearchedQuery(term);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // "/" focuses the search bar unless the user is already typing somewhere.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.defaultPrevented || isEditableTarget(event.target)) return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close the dropdown when clicking outside the search area.
  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  // Keep the active option visible while moving with the arrow keys.
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    document
      .getElementById(`${listboxId}-option-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, listboxId, open]);

  function handleKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      if (visibleResults.length === 0) return;
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % visibleResults.length);
      return;
    }
    if (event.key === "ArrowUp") {
      if (visibleResults.length === 0) return;
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index <= 0 ? visibleResults.length - 1 : index - 1));
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (open && activeIndex >= 0 && visibleResults[activeIndex]) {
        const id = visibleResults[activeIndex].id;
        resetSearch();
        router.push(`/admin/rims/${id}/edit`);
        return;
      }
      if (hasQuery) {
        const term = trimmed;
        resetSearch();
        router.push(`/admin/rims?q=${encodeURIComponent(term)}`);
      }
      return;
    }
    if (event.key === "Escape") {
      if (open) {
        event.preventDefault();
        setOpen(false);
        setActiveIndex(-1);
      }
      return;
    }
  }

  const showDropdown = open && hasQuery;
  const showEmpty =
    showDropdown && !loading && visibleResults.length === 0 && searchedQuery === trimmed;

  return (
    <div ref={containerRef} role="search" className="relative w-full">
      <label htmlFor="admin-search" className="sr-only">
        Search rims
      </label>
      <input
        ref={inputRef}
        id="admin-search"
        type="search"
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={
          showDropdown && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
        }
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(event) => handleChange(event.target.value)}
        onFocus={() => {
          if (hasQuery && visibleResults.length > 0) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Search rims by name, brand, or Asset ID"
        className="admin-input w-full"
      />

      {showDropdown && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
          {visibleResults.length > 0 ? (
            <ul
              id={listboxId}
              role="listbox"
              aria-label="Search results"
              className="max-h-[min(24rem,60vh)] overflow-y-auto py-1"
            >
              {visibleResults.map((result, index) => (
                <li key={result.id} role="presentation">
                  <Link
                    id={`${listboxId}-option-${index}`}
                    role="option"
                    aria-selected={index === activeIndex}
                    href={`/admin/rims/${result.id}/edit`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={resetSearch}
                    className={`flex min-h-[56px] items-center gap-3 px-3 py-2 transition-colors duration-150 ${
                      index === activeIndex ? "bg-accent-surface" : "hover:bg-bg"
                    }`}
                  >
                    {result.thumb_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={result.thumb_url}
                        alt=""
                        width={36}
                        height={36}
                        loading="lazy"
                        className="h-9 w-9 shrink-0 rounded-md border border-border bg-surface object-cover"
                      />
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-[10px] text-muted">
                        No img
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-sm font-medium text-text">
                        {result.name}
                      </span>
                      <span className="block break-words text-xs text-muted">
                        {result.brand_name ?? "No brand"}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        result.status === "published"
                          ? "border-success bg-success/10 text-success"
                          : "border-border text-muted"
                      }`}
                    >
                      {result.status === "published" ? "Published" : "Draft"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p id={listboxId} role="status" className="px-3 py-4 text-sm text-muted">
              {loading || !showEmpty ? "Searching..." : "No rims found."}
            </p>
          )}
          {visibleResults.length > 0 && (
            <p className="border-t border-border px-3 py-2 text-xs text-muted">
              Enter on a result opens it. Enter without a selection searches the rim list.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
