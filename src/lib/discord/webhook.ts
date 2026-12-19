const MAX_TITLE_LENGTH = 256;
const MAX_FIELD_NAME_LENGTH = 256;
const MAX_FIELD_VALUE_LENGTH = 1024;
const MAX_FIELDS = 25;
const MAX_EMBED_LENGTH = 6000;

export type DiscordEmbedField = {
  name: string;
  value: string;
  inline?: boolean;
};

export type DiscordEmbed = {
  title: string;
  fields: DiscordEmbedField[];
};

function truncate(value: string, limit: number): string {
  if (limit <= 0) return "";
  if (value.length <= limit) return value;
  if (limit === 1) return "…";
  return `${value.slice(0, limit - 1)}…`;
}

function safeErrorLabel(error: unknown): string {
  if (error && typeof error === "object") {
    const record = error as { name?: unknown; code?: unknown };
    const name = typeof record.name === "string" ? record.name : "";
    const code = typeof record.code === "string" ? record.code : "";
    if (name || code) return [name, code].filter(Boolean).join("/");
  }
  return "unknown";
}

function fitEmbed(embed: DiscordEmbed) {
  const title = truncate(embed.title, MAX_TITLE_LENGTH);
  let remaining = MAX_EMBED_LENGTH - title.length;
  const fields: DiscordEmbedField[] = [];

  for (const field of embed.fields.slice(0, MAX_FIELDS)) {
    if (remaining <= 0) break;
    const name = truncate(field.name, Math.min(MAX_FIELD_NAME_LENGTH, remaining));
    remaining -= name.length;
    const rawValue = field.value.trim() || "(empty)";
    const value = truncate(rawValue, Math.min(MAX_FIELD_VALUE_LENGTH, remaining));
    remaining -= value.length;
    if (!name || !value) continue;
    fields.push({ name, value, inline: field.inline });
  }

  return { title, fields };
}

// Sends one embed to a Discord webhook. Visitor text only goes into embed fields,
// never into message content, and mentions are disabled.
export async function sendDiscordEmbed(
  webhookUrl: string | undefined,
  embed: DiscordEmbed
): Promise<{ ok: true } | { ok: false }> {
  if (!webhookUrl) return { ok: false };

  const fitted = fitEmbed(embed);

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        embeds: [fitted],
        allowed_mentions: { parse: [] },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error("Discord webhook failed", response.status);
      return { ok: false };
    }

    return { ok: true };
  } catch (error) {
    console.error("Discord webhook request failed", safeErrorLabel(error));
    return { ok: false };
  }
}
