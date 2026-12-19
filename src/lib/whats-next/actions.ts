"use server";

import { sendDiscordEmbed, type DiscordEmbedField } from "@/lib/discord/webhook";

const MAX_COMMENT_LENGTH = 500;
const MAX_NAME_LENGTH = 40;
const MAX_ROBLOX_USERNAME_LENGTH = 20;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_LINK_LENGTH = 200;
const MAX_ASSET_ID_LENGTH = 20;
const RATE_WINDOW_MS = 60_000;
const MAX_SENDS_PER_WINDOW = 10;

const SUPPORT_IDENTITY_LABELS = {
  name: "Name",
  discord: "Discord username",
  roblox: "Roblox username",
} as const;

type SupportIdentity = keyof typeof SUPPORT_IDENTITY_LABELS;

function parseSupportIdentity(value: FormDataEntryValue | null): SupportIdentity | null {
  if (value === "name" || value === "discord" || value === "roblox") return value;
  return null;
}

type SupportState = { ok: true } | { ok: false; error: string };

type RequestState = { ok: true } | { ok: false; error: string };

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
  const identityType = parseSupportIdentity(formData.get("identityType"));
  const nameValue = formData.get("name");
  const comment = typeof commentValue === "string" ? commentValue.trim() : "";
  const name = typeof nameValue === "string" ? nameValue.trim() : "";

  if (!identityType) {
    return {
      ok: false,
      error: "Choose Name, Discord username, or Roblox username.",
    };
  }

  if (comment.length > MAX_COMMENT_LENGTH) {
    return {
      ok: false,
      error: `Keep your message under ${MAX_COMMENT_LENGTH} characters.`,
    };
  }

  const identityLabel = SUPPORT_IDENTITY_LABELS[identityType];

  if (name.length > MAX_NAME_LENGTH) {
    return {
      ok: false,
      error: `Keep your ${identityLabel.toLowerCase()} under ${MAX_NAME_LENGTH} characters.`,
    };
  }

  if (!allowSend()) {
    return { ok: false, error: "Too many messages right now. Try again in a minute." };
  }

  const result = await sendDiscordEmbed(process.env.DISCORD_SUPPORT_WEBHOOK_URL, {
    title: "New support message",
    fields: [
      { name: "Message", value: comment || "(empty)" },
      { name: identityLabel, value: name || "(anonymous)" },
    ],
  });

  if (!result.ok) {
    return {
      ok: false,
      error: "Couldn't send that right now. Please try again later.",
    };
  }

  return { ok: true };
}

export async function submitRimRequest(formData: FormData): Promise<RequestState> {
  // Honeypot field: real visitors never fill this.
  const website = formData.get("website");
  if (typeof website === "string" && website.trim() !== "") {
    return { ok: true };
  }

  const descriptionValue = formData.get("description");
  const linkValue = formData.get("link");
  const assetIdValue = formData.get("assetId");
  const robloxUsernameValue = formData.get("robloxUsername");

  const description =
    typeof descriptionValue === "string" ? descriptionValue.trim() : "";
  const link = typeof linkValue === "string" ? linkValue.trim() : "";
  const assetId = typeof assetIdValue === "string" ? assetIdValue.trim() : "";
  const robloxUsername =
    typeof robloxUsernameValue === "string"
      ? robloxUsernameValue.trim().replace(/^@/, "").trim()
      : "";

  if (!description) {
    return { ok: false, error: "Tell me a bit about the rim first." };
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `Keep the description under ${MAX_DESCRIPTION_LENGTH} characters.`,
    };
  }

  if (link.length > MAX_LINK_LENGTH) {
    return {
      ok: false,
      error: `Keep the reference link under ${MAX_LINK_LENGTH} characters.`,
    };
  }

  if (assetId && !new RegExp(`^\\d{1,${MAX_ASSET_ID_LENGTH}}$`).test(assetId)) {
    return {
      ok: false,
      error: `Asset ID should be numbers only, up to ${MAX_ASSET_ID_LENGTH} digits.`,
    };
  }

  if (robloxUsername.length > MAX_ROBLOX_USERNAME_LENGTH) {
    return {
      ok: false,
      error: `Keep the Roblox username under ${MAX_ROBLOX_USERNAME_LENGTH} characters (without the @).`,
    };
  }

  if (!allowSend()) {
    return { ok: false, error: "Too many messages right now. Try again in a minute." };
  }

  const fields: DiscordEmbedField[] = [{ name: "Description", value: description }];
  if (link) fields.push({ name: "Reference link", value: link });
  if (assetId) fields.push({ name: "Asset ID", value: assetId });
  if (robloxUsername) fields.push({ name: "Roblox username", value: robloxUsername });

  const result = await sendDiscordEmbed(process.env.DISCORD_REQUESTS_WEBHOOK_URL, {
    title: "New rim request",
    fields,
  });

  if (!result.ok) {
    return {
      ok: false,
      error: "Couldn't send that right now. Please try again later.",
    };
  }

  return { ok: true };
}
