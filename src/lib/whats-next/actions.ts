"use server";

import { sendDiscordEmbed } from "@/lib/discord/webhook";

const MAX_COMMENT_LENGTH = 500;
const MAX_NAME_LENGTH = 40;
const RATE_WINDOW_MS = 60_000;
const MAX_SENDS_PER_WINDOW = 10;

type SupportState =
  | { ok: true }
  | { ok: false; error: string; invite?: boolean };

let windowStart = 0;
let windowCount = 0;

// Small best-effort process-level check; not real rate limiting.
function allowSend(): boolean {
  const now = Date.now();
  if (now - windowStart > RATE_WINDOW_MS) {
    windowStart = now;
    windowCount = 0;
  }
  if (windowCount >= MAX_SENDS_PER_WINDOW) return false;
  windowCount += 1;
  return true;
}

export async function submitSupport(formData: FormData): Promise<SupportState> {
  // Honeypot field: real visitors never fill this.
  const website = formData.get("website");
  if (typeof website === "string" && website.trim() !== "") {
    return { ok: true };
  }

  const commentValue = formData.get("comment");
  const nameValue = formData.get("name");
  const comment = typeof commentValue === "string" ? commentValue.trim() : "";
  const name = typeof nameValue === "string" ? nameValue.trim() : "";

  if (comment.length > MAX_COMMENT_LENGTH) {
    return {
      ok: false,
      error: `Keep your message under ${MAX_COMMENT_LENGTH} characters.`,
    };
  }

  if (name.length > MAX_NAME_LENGTH) {
    return {
      ok: false,
      error: `Keep your name under ${MAX_NAME_LENGTH} characters.`,
    };
  }

  if (!allowSend()) {
    return { ok: false, error: "Too many messages right now. Try again in a minute." };
  }

  const result = await sendDiscordEmbed(process.env.DISCORD_SUPPORT_WEBHOOK_URL, {
    title: "New support message",
    fields: [
      { name: "Message", value: comment || "(empty)" },
      { name: "Name", value: name || "(anonymous)" },
    ],
  });

  if (!result.ok) {
    return {
      ok: false,
      error: "Couldn't send that right now. Please try again, or find me on Discord:",
      invite: true,
    };
  }

  return { ok: true };
}
