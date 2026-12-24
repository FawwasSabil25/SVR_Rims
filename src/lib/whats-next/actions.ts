"use server";

import {
  escapeDiscordMarkdown,
  sendDiscordEmbed,
  type DiscordEmbedField,
} from "@/lib/discord/webhook";

const MAX_ROBLOX_USERNAME_LENGTH = 20;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_LINK_LENGTH = 200;
const MAX_ASSET_ID_LENGTH = 20;
const RATE_WINDOW_MS = 60_000;
const MAX_SENDS_PER_WINDOW = 10;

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

  let referenceLink: string | null = null;
  if (link) {
    let parsed: URL;
    try {
      parsed = new URL(link);
    } catch {
      return { ok: false, error: "Reference link must be a valid http or https URL." };
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false, error: "Reference link must start with http:// or https://." };
    }
    if (parsed.username || parsed.password) {
      return {
        ok: false,
        error: "Reference link cannot include a username or password.",
      };
    }
    referenceLink = parsed.href;
  }

  if (assetId && !new RegExp(`^\\d{1,${MAX_ASSET_ID_LENGTH}}$`).test(assetId)) {
    return {
      ok: false,
      error: `Asset ID should be numbers only, up to ${MAX_ASSET_ID_LENGTH} digits.`,
    };
  }

  if (assetId && !robloxUsername) {
    return {
      ok: false,
      error: "Add your Roblox username to verify the Asset ID before sending.",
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

  const fields: DiscordEmbedField[] = [
    { name: "Description", value: escapeDiscordMarkdown(description) },
  ];
  if (referenceLink) {
    fields.push({ name: "Reference link", value: escapeDiscordMarkdown(referenceLink) });
  }
  if (assetId) fields.push({ name: "Asset ID", value: assetId });
  if (assetId && robloxUsername) {
    fields.push({ name: "Roblox username", value: escapeDiscordMarkdown(robloxUsername) });
  }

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
