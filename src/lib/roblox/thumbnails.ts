// Roblox thumbnail metadata lookup (no Supabase, no auth, no secrets)
import { ASSET_ID_PATTERN } from "./guards";

const THUMBNAIL_ENDPOINT = "https://thumbnails.roblox.com/v1/assets";
const THUMBNAIL_SIZE = "700x700";
const MAX_RESPONSE_BYTES = 64 * 1024; // 64KB limit before JSON.parse
const TIMEOUT_MS = 10_000;

export type ThumbnailInfo = { state: string; imageUrl: string | null };

export type ThumbnailInfoResult =
  | { ok: true; info: ThumbnailInfo }
  | { ok: false; error: string };

export type ThumbnailStateCheck = { ok: true } | { ok: false; error: string };

// Only Completed may continue; every other value, including unknown ones, stops the import
export function describeThumbnailState(state: string | null): ThumbnailStateCheck {
  if (state === "Completed") return { ok: true };
  if (state === "Pending") {
    return { ok: false, error: "The thumbnail is not ready yet. Try again later." };
  }
  if (state === "Blocked" || state === "InReview") {
    return { ok: false, error: "Roblox blocked or is reviewing this thumbnail." };
  }
  return { ok: false, error: `Unknown thumbnail state: ${state}` };
}

// Read data[0] defensively: unknown shapes return null instead of throwing
function parseThumbnailInfo(payload: unknown): ThumbnailInfo | null {
  if (typeof payload !== "object" || payload === null) return null;
  const data = (payload as { data?: unknown }).data;
  if (!Array.isArray(data) || data.length === 0) return null;
  const first: unknown = data[0];
  if (typeof first !== "object" || first === null) return null;
  const { state, imageUrl } = first as { state?: unknown; imageUrl?: unknown };
  if (typeof state !== "string") return null;
  return { state, imageUrl: typeof imageUrl === "string" ? imageUrl : null };
}

// Look up the thumbnail state for an Asset ID; the server builds the URL, never the client
export async function fetchThumbnailInfo(assetId: string): Promise<ThumbnailInfoResult> {
  if (!ASSET_ID_PATTERN.test(assetId)) {
    return { ok: false, error: "Asset ID must be digits only, 1 to 20 characters." };
  }

  const url = new URL(THUMBNAIL_ENDPOINT);
  url.searchParams.set("assetIds", assetId);
  url.searchParams.set("size", THUMBNAIL_SIZE);
  url.searchParams.set("format", "Png");
  url.searchParams.set("isCircular", "false");

  let response: Response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      redirect: "error",
      credentials: "omit",
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "Could not reach Roblox. Try again in a moment." };
  }

  if (response.status !== 200) {
    return { ok: false, error: "Roblox returned an unexpected response. Try again in a moment." };
  }

  // Read response body with size limit before JSON.parse
  if (!response.body) return { ok: false, error: "Roblox returned empty response." };
  const reader = response.body.getReader();
  let total = 0;
  const chunks: Uint8Array[] = [];
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        return { ok: false, error: "Roblox returned too much data." };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, error: "Could not read Roblox response." };
  }
  
  let payload: unknown;
  try {
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    payload = new TextDecoder().decode(merged);
    payload = JSON.parse(payload as string);
  } catch {
    return { ok: false, error: "Roblox returned an unexpected response." };
  }

  const info = parseThumbnailInfo(payload);
  if (!info) {
    return { ok: false, error: "Roblox has no thumbnail for that Asset ID." };
  }

  return { ok: true, info };
}
