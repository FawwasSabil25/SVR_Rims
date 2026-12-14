// Roblox thumbnail metadata lookup (no Supabase, no auth, no secrets)
import { ASSET_ID_PATTERN } from "./guards";

const THUMBNAIL_ENDPOINT = "https://thumbnails.roblox.com/v1/assets";
const THUMBNAIL_SIZE = "700x700";
const TIMEOUT_MS = 10_000;

export type ThumbnailInfo = { state: string; imageUrl: string | null };

export type ThumbnailInfoResult =
  | { ok: true; info: ThumbnailInfo }
  | { ok: false; error: string };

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
    return { ok: false, error: `Roblox returned HTTP ${response.status}.` };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { ok: false, error: "Roblox returned an unexpected response." };
  }

  const info = parseThumbnailInfo(payload);
  if (!info) {
    return { ok: false, error: "Roblox has no thumbnail for that Asset ID." };
  }

  return { ok: true, info };
}
