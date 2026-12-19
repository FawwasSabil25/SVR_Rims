import { NextResponse } from "next/server";

const MAX_LENGTH = 1000;
const MAX_BODY_BYTES = 4 * 1024;
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 5;

const attempts = new Map<string, { count: number; resetAt: number }>();

function safeErrorLabel(error: unknown): string {
  if (error && typeof error === "object") {
    const record = error as { name?: unknown; code?: unknown };
    const name = typeof record.name === "string" ? record.name : "";
    const code = typeof record.code === "string" ? record.code : "";
    if (name || code) return [name, code].filter(Boolean).join("/");
  }
  return "unknown";
}

async function readBoundedBody(
  request: Request
): Promise<{ ok: true; text: string } | { ok: false; status: 400 | 413 }> {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const trimmed = contentLength.trim();
    if (!/^\d+$/.test(trimmed)) return { ok: false, status: 400 };
    if (Number(trimmed) > MAX_BODY_BYTES) return { ok: false, status: 413 };
  }

  if (!request.body) return { ok: true, text: "" };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413 };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400 };
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { ok: true, text: new TextDecoder().decode(merged) };
}

function getClientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

function isRateLimited(key: string) {
  const now = Date.now();

  if (attempts.size > 5000) {
    for (const [entryKey, entry] of attempts) {
      if (entry.resetAt <= now) attempts.delete(entryKey);
    }
  }

  const entry = attempts.get(key);
  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) return true;

  entry.count += 1;
  return false;
}

export async function POST(request: Request) {
  const webhookUrl = process.env.DISCORD_FEEDBACK_WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json(
      { error: "Feedback isn't configured yet." },
      { status: 503 }
    );
  }

  const rawBody = await readBoundedBody(request);
  if (!rawBody.ok) {
    return NextResponse.json(
      { error: rawBody.status === 413 ? "Request too large." : "Invalid request." },
      { status: rawBody.status }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody.text);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { message, website } = body as {
    message?: unknown;
    website?: unknown;
  };

  // Honeypot field: real visitors never fill this.
  if (typeof website === "string" && website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  if (typeof message !== "string" || message.trim() === "") {
    return NextResponse.json(
      { error: "Write a short message first." },
      { status: 400 }
    );
  }

  const trimmed = message.trim();
  if (trimmed.length > MAX_LENGTH) {
    return NextResponse.json(
      { error: `Keep feedback under ${MAX_LENGTH} characters.` },
      { status: 400 }
    );
  }

  if (isRateLimited(getClientKey(request))) {
    return NextResponse.json(
      { error: "Too many messages. Try again in a minute." },
      { status: 429 }
    );
  }

  try {
    const discordResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: `New feedback from severe.:\n\n${trimmed}`,
        allowed_mentions: { parse: [] },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!discordResponse.ok) {
      console.error("Discord feedback webhook failed", discordResponse.status);
      return NextResponse.json(
        { error: "Could not send feedback. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Discord feedback webhook request failed", safeErrorLabel(error));
    return NextResponse.json(
      { error: "Could not send feedback. Please try again." },
      { status: 502 }
    );
  }
}
