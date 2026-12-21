"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { submitRimRequest } from "@/lib/whats-next/actions";

const COOLDOWN_KEY = "severe-whats-next-request-cooldown";
const COOLDOWN_MS = 60_000;

type RequestState = { ok: true } | { ok: false; error: string };

const inputClass =
  "mt-2 min-h-[44px] w-full rounded-xl border border-border bg-bg px-3 text-base text-text placeholder:text-muted transition-colors duration-150 hover:border-muted/60 focus-visible:border-accent";

export default function RimRequestForm() {
  const [isPending, startSubmit] = useTransition();
  const [clientError, setClientError] = useState("");
  const [assetId, setAssetId] = useState("");
  const [robloxUsername, setRobloxUsername] = useState("");
  const [state, formAction] = useActionState(
    async (_prev: RequestState | null, formData: FormData) => {
      const result = await submitRimRequest(formData);
      if (result.ok) {
        setAssetId("");
        setRobloxUsername("");
      }
      return result;
    },
    null
  );
  const formRef = useRef<HTMLFormElement>(null);

  const hasAssetId = assetId.trim() !== "";
  const missingRobloxUsername = hasAssetId && robloxUsername.trim() === "";

  useEffect(() => {
    if (!state?.ok) return;
    formRef.current?.reset();
    try {
      localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
    } catch {
      // Storage can be blocked; the server check still applies.
    }
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;

    if (missingRobloxUsername) {
      setClientError("Add your Roblox username to verify the Asset ID before sending.");
      return;
    }

    try {
      const last = Number(localStorage.getItem(COOLDOWN_KEY) ?? 0);
      if (last > 0 && Date.now() - last < COOLDOWN_MS) {
        setClientError("Please wait a minute before sending again.");
        return;
      }
    } catch {
      // Storage can be blocked; continue without the browser cooldown.
    }

    setClientError("");
    const formData = new FormData(event.currentTarget);
    startSubmit(() => formAction(formData));
  }

  const serverError = state && !state.ok ? state : null;
  const error = clientError || serverError?.error || "";
  const success = Boolean(state?.ok) && !clientError;

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isPending || undefined}
      className="mt-5 w-full space-y-4 border-t border-border pt-5"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label htmlFor="request-description" className="block text-sm font-medium text-text">
            Describe the rim
          </label>
          <p className="mt-0.5 text-xs text-muted" lang="id">
            Jelaskan velgnya
          </p>
          <textarea
            id="request-description"
            name="description"
            rows={3}
            maxLength={500}
            className="mt-2 w-full rounded-xl border border-border bg-bg px-3 py-2 text-base text-text placeholder:text-muted transition-colors duration-150 hover:border-muted/60 focus-visible:border-accent"
          />
        </div>

        <div>
          <label htmlFor="request-link" className="block text-sm font-medium text-text">
            Reference link (optional)
          </label>
          <p className="mt-0.5 text-xs text-muted" lang="id">
            Link referensi (opsional)
          </p>
          <input
            id="request-link"
            name="link"
            type="text"
            inputMode="url"
            maxLength={200}
            autoComplete="off"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="request-asset-id" className="block text-sm font-medium text-text">
            Asset ID (optional)
          </label>
          <p className="mt-0.5 text-xs text-muted" lang="id">
            Asset ID (opsional)
          </p>
          <input
            id="request-asset-id"
            name="assetId"
            type="text"
            inputMode="numeric"
            maxLength={20}
            autoComplete="off"
            value={assetId}
            onChange={(event) => setAssetId(event.target.value)}
            aria-describedby="request-asset-id-note"
            className={inputClass}
          />
          <p id="request-asset-id-note" className="mt-1 text-xs text-muted">
            Numbers only, up to 20 digits. Used only to talk about the rim, never published or
            imported.
          </p>
          <p className="mt-0.5 text-xs text-muted" lang="id">
            Hanya angka, maksimal 20 digit. Hanya untuk diskusi, tidak pernah diterbitkan atau
            diimpor.
          </p>
        </div>

        {hasAssetId && (
          <div className="md:col-span-2">
            <label htmlFor="request-roblox-username" className="block text-sm font-medium text-text">
              Roblox username (required)
            </label>
            <p className="mt-0.5 text-xs text-muted" lang="id">
              Username Roblox (wajib)
            </p>
            <input
              id="request-roblox-username"
              name="robloxUsername"
              type="text"
              maxLength={20}
              autoComplete="off"
              required
              value={robloxUsername}
              onChange={(event) => setRobloxUsername(event.target.value)}
              aria-describedby="request-roblox-username-note"
              className={inputClass}
            />
            <p id="request-roblox-username-note" className="mt-1 text-xs text-muted">
              Required to verify that the Asset ID belongs to you.
            </p>
            <p className="mt-0.5 text-xs text-muted" lang="id">
              Wajib diisi untuk memverifikasi bahwa Asset ID itu milikmu.
            </p>
          </div>
        )}
      </div>

      <div aria-hidden="true" className="hidden">
        <label htmlFor="request-website">Website</label>
        <input
          id="request-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="flex flex-col items-start gap-1">
        <button
          type="submit"
          disabled={isPending || missingRobloxUsername}
          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Sending..." : "Send request"}
        </button>
      </div>

      <div id="rim-request-status" aria-live="polite">
        {success && (
          <>
            <p className="text-sm text-success">Request sent. I&apos;ll take a look!</p>
            <p className="mt-0.5 text-xs text-muted" lang="id">
              Permintaan terkirim. Nanti saya lihat ya!
            </p>
          </>
        )}
        {error && <p className="text-sm text-danger">{error}</p>}
      </div>
    </form>
  );
}
