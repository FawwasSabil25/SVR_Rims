"use client";

import {
  useActionState,
  useEffect,
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
} from "react";
import { DISCORD_INVITE_URL } from "@/lib/discord-invite";
import { submitSupport } from "@/lib/whats-next/actions";

const DONE_KEY = "severe-whats-next-support-done";
const COOLDOWN_KEY = "severe-whats-next-support-cooldown";
const COOLDOWN_MS = 60_000;

type SupportState = { ok: true } | { ok: false; error: string; invite?: boolean };

function subscribe() {
  return () => {};
}

function getDoneSnapshot(): boolean {
  try {
    return localStorage.getItem(DONE_KEY) === "1";
  } catch {
    return false;
  }
}

function getDoneServerSnapshot(): boolean {
  return false;
}

export default function SupportBlock() {
  const [state, formAction] = useActionState(
    (_prev: SupportState | null, formData: FormData) => submitSupport(formData),
    null
  );
  const [isPending, startSubmit] = useTransition();
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [cooldownError, setCooldownError] = useState("");
  const storedDone = useSyncExternalStore(subscribe, getDoneSnapshot, getDoneServerSnapshot);
  const locked = storedDone || Boolean(state?.ok);

  useEffect(() => {
    if (!state?.ok) return;
    try {
      localStorage.setItem(DONE_KEY, "1");
    } catch {
      // Storage can be blocked; the locked state still holds on this page.
    }
    try {
      localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
    } catch {
      // Storage can be blocked; the server check still applies.
    }
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;

    try {
      const last = Number(localStorage.getItem(COOLDOWN_KEY) ?? 0);
      if (last > 0 && Date.now() - last < COOLDOWN_MS) {
        setCooldownError("Please wait a minute before sending again.");
        return;
      }
    } catch {
      // Storage can be blocked; continue without the browser cooldown.
    }

    setCooldownError("");
    const formData = new FormData(event.currentTarget);
    startSubmit(() => formAction(formData));
  }

  const serverError = state && !state.ok ? state : null;
  const error = cooldownError || serverError?.error || "";
  const showInvite = !cooldownError && Boolean(serverError?.invite);

  return (
    <div className="mt-10 rounded-xl border border-border bg-surface p-5 md:p-6">
      <div className="flex flex-col items-start gap-1">
        <button
          type="button"
          onClick={() => {
            if (!locked) setOpen((value) => !value);
          }}
          disabled={locked}
          aria-expanded={locked ? undefined : open}
          aria-controls={!locked && open ? "support-form" : undefined}
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-transparent bg-accent px-6 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90 disabled:cursor-default disabled:opacity-100"
        >
          {locked ? "Thanks!" : "I support you!"}
        </button>
        <p className="text-xs text-muted" lang="id">
          {locked ? "Terima kasih!" : "Saya dukung kamu!"}
        </p>
      </div>

      {open && !locked && (
        <form
          id="support-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isPending || undefined}
          className="mt-5 max-w-[640px] space-y-4"
        >
          <div>
            <label htmlFor="support-comment" className="block text-sm font-medium text-text">
              What do you think will help us grow? It&apos;s fine if it&apos;s empty.
            </label>
            <p className="mt-0.5 text-xs text-muted" lang="id">
              Menurutmu apa yang bisa bantu situs ini berkembang? Kosong juga tidak apa-apa.
            </p>
            <textarea
              id="support-comment"
              name="comment"
              rows={3}
              maxLength={500}
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
                setCooldownError("");
              }}
              className="mt-2 w-full rounded-xl border border-border bg-bg px-3 py-2 text-base text-text placeholder:text-muted transition-colors duration-150 hover:border-muted/60 focus-visible:border-accent"
            />
          </div>

          <div>
            <label htmlFor="support-name" className="block text-sm font-medium text-text">
              Your name (optional)
            </label>
            <p className="mt-0.5 text-xs text-muted" lang="id">
              Nama kamu (opsional)
            </p>
            <input
              id="support-name"
              name="name"
              type="text"
              maxLength={40}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setCooldownError("");
              }}
              className="mt-2 min-h-[44px] w-full rounded-xl border border-border bg-bg px-3 text-base text-text placeholder:text-muted transition-colors duration-150 hover:border-muted/60 focus-visible:border-accent"
            />
          </div>

          <div aria-hidden="true" className="hidden">
            <label htmlFor="support-website">Website</label>
            <input
              id="support-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="flex flex-col items-start gap-1">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Sending..." : "Send"}
            </button>
            <p className="text-xs text-muted" lang="id">
              Kirim
            </p>
          </div>

          <p
            id="support-status"
            aria-live="polite"
            className={`min-h-5 text-sm ${error ? "text-danger" : "text-success"}`}
          >
            {error}
            {showInvite && (
              <>
                {" "}
                <a
                  href={DISCORD_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline underline-offset-2"
                >
                  Join the Discord
                </a>
              </>
            )}
          </p>
        </form>
      )}
    </div>
  );
}
