"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "sent" | "error";

export default function FeedbackForm() {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = message.trim();
    if (!trimmed) {
      setStatus("error");
      setError("Write a short message first.");
      return;
    }

    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          website: String(new FormData(event.currentTarget).get("website") ?? ""),
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !data?.ok) {
        setStatus("error");
        setError(data?.error ?? "Could not send feedback. Please try again.");
        return;
      }

      setMessage("");
      setStatus("sent");
    } catch {
      setStatus("error");
      setError("Could not send feedback. Please try again.");
    }
  }

  function handleChange(value: string) {
    setMessage(value);
    if (status === "sent" || status === "error") {
      setStatus("idle");
      setError("");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="feedback-heading"
      className="w-full max-w-xl"
    >
      <h2 id="feedback-heading" className="text-lg font-semibold text-text">
        What do you think?
      </h2>
      <p className="mt-1 text-xs text-muted" lang="id">
        Menurutmu gimana?
      </p>
      <label htmlFor="footer-feedback" className="mt-4 block text-sm text-muted">
        Tell me what you like or want next, or any problems or ideas.
      </label>
      <p className="mt-0.5 text-xs text-muted" lang="id">
        Ceritakan apa yang kamu suka atau mau berikutnya, atau masalah dan ide yang kamu punya.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          id="footer-feedback"
          name="message"
          type="text"
          value={message}
          onChange={(event) => handleChange(event.target.value)}
          maxLength={1000}
          placeholder="Share a thought, idea, or problem"
          aria-describedby="footer-feedback-status"
          aria-invalid={status === "error" ? true : undefined}
          className="min-h-[44px] min-w-0 flex-1 rounded-full border border-border bg-surface px-4 text-base text-text placeholder:text-muted transition-colors duration-150 hover:border-muted/40 focus-visible:border-accent"
        />
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? "Sending..." : "Send feedback"}
        </button>
      </div>
      <p
        id="footer-feedback-status"
        aria-live="polite"
        className={`mt-2 min-h-5 text-sm ${
          status === "error" ? "text-danger" : "text-success"
        }`}
      >
        {status === "error"
          ? error
          : status === "sent"
            ? "Thanks! I got it."
            : ""}
      </p>
    </form>
  );
}
