"use client";

import {
  useActionState,
  useEffect,
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
} from "react";
import {
  Root as Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@animate-ui/react/primitives/radix-ui/dialog";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { submitSupport } from "@/lib/whats-next/actions";

const DONE_KEY = "severe-whats-next-support-done";
const COOLDOWN_KEY = "severe-whats-next-support-cooldown";
const COOLDOWN_MS = 60_000;

type SupportState = { ok: true } | { ok: false; error: string };

type IdentityType = "name" | "discord" | "roblox";

const IDENTITY_LABELS: Record<
  IdentityType,
  { label: string; labelId: string }
> = {
  name: { label: "Your name", labelId: "Nama kamu" },
  discord: { label: "Your Discord username", labelId: "Username Discord kamu" },
  roblox: { label: "Your Roblox username", labelId: "Username Roblox kamu" },
};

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
  const [identityType, setIdentityType] = useState<IdentityType>("name");
  const [name, setName] = useState("");
  const [cooldownError, setCooldownError] = useState("");
  const storedDone = useSyncExternalStore(subscribe, getDoneSnapshot, getDoneServerSnapshot);
  const locked = storedDone || Boolean(state?.ok);
  const reduceMotion = useShouldReduceMotion();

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
  const dialogOpen = open && !locked;
  const instantTransition = reduceMotion ? { duration: 0 } : undefined;

  return (
    <div className="mt-10 rounded-xl border border-border bg-surface p-5 md:p-6">
      <p className="max-w-[640px] text-base leading-relaxed text-text">
        If you like this site and want me to keep going,
      </p>
      <p className="mt-1 max-w-[640px] text-xs text-muted" lang="id">
        Kalau kamu suka situs ini dan ingin saya terus lanjut,
      </p>

      <Dialog
        open={dialogOpen}
        onOpenChange={(nextOpen) => {
          if (locked) return;
          setOpen(nextOpen);
        }}
      >
        <div className="mt-4 flex flex-col items-start gap-1">
          <DialogTrigger asChild>
            <button
              type="button"
              aria-disabled={locked || undefined}
              className={`inline-flex min-h-[44px] items-center justify-center rounded-full border border-transparent bg-accent px-6 text-sm font-semibold text-accent-text transition-colors duration-150 ${
                locked ? "cursor-default" : "hover:bg-accent/90"
              }`}
            >
              {locked ? "Thanks!" : "Yes, keep going"}
            </button>
          </DialogTrigger>
          <p className="text-xs text-muted" lang="id">
            {locked ? "Terima kasih!" : "Iya, lanjut terus!"}
          </p>
        </div>

        <DialogPortal>
          <DialogOverlay
            className="fixed inset-0 z-50 bg-nav-bg"
            transition={instantTransition}
            exitTransition={instantTransition}
          />
          <DialogContent
            from="bottom"
            transition={instantTransition}
            exitTransition={instantTransition}
            className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[560px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-surface p-5 text-text md:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <DialogTitle className="display-heading text-[22px] tracking-tight text-text">
                  Tell me what you think
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-muted" lang="id">
                  Ceritakan pendapatmu
                </DialogDescription>
              </div>
              <DialogClose asChild>
                <button
                  type="button"
                  aria-label="Close"
                  className="-mr-1 -mt-1 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors duration-150 hover:bg-accent-surface hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </DialogClose>
            </div>

            <form
              id="support-form"
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isPending || undefined}
              className="mt-4 max-w-[640px] space-y-4"
            >
              <div>
                <label
                  htmlFor="support-comment"
                  className="block text-sm font-medium text-text"
                >
                  What do you think will help us grow? It&apos;s fine if it&apos;s empty.
                </label>
                <p className="mt-0.5 text-xs text-muted" lang="id">
                  Menurutmu apa yang bisa bantu situs ini berkembang? Kosong juga tidak
                  apa-apa.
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
                  className="mt-2 w-full rounded-xl border border-border bg-bg px-3 py-2 text-base text-text placeholder:text-muted transition-colors duration-150 hover:border-muted/60 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="support-identity-type"
                  className="block text-sm font-medium text-text"
                >
                  What are you sharing?
                </label>
                <p className="mt-0.5 text-xs text-muted" lang="id">
                  Kamu mau kasih apa? Nama, username Discord, atau username Roblox?
                </p>
                <select
                  id="support-identity-type"
                  name="identityType"
                  value={identityType}
                  onChange={(event) => {
                    setIdentityType(event.target.value as IdentityType);
                    setCooldownError("");
                  }}
                  className="mt-2 min-h-[44px] w-full rounded-xl border border-border bg-bg px-3 text-base text-text transition-colors duration-150 hover:border-muted/60 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <option value="name">Name</option>
                  <option value="discord">Discord username</option>
                  <option value="roblox">Roblox username</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="support-name"
                  className="block text-sm font-medium text-text"
                >
                  {IDENTITY_LABELS[identityType].label} (optional)
                </label>
                <p className="mt-0.5 text-xs text-muted" lang="id">
                  {IDENTITY_LABELS[identityType].labelId} (opsional)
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
                  className="mt-2 min-h-[44px] w-full rounded-xl border border-border bg-bg px-3 text-base text-text placeholder:text-muted transition-colors duration-150 hover:border-muted/60 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isPending ? "Sending..." : "Send"}
                </button>
              </div>

              <p
                id="support-status"
                aria-live="polite"
                className={`min-h-5 text-sm ${error ? "text-danger" : "text-success"}`}
              >
                {error}
              </p>
            </form>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </div>
  );
}
