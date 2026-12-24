// Roblox asset metadata lookup (no Supabase, no auth, no secrets)
import { ASSET_ID_PATTERN } from "./guards";

const ASSET_DETAILS_ENDPOINT = "https://economy.roblox.com/v2/assets";
const MAX_RESPONSE_BYTES = 64 * 1024; // 64KB limit before JSON.parse
const TIMEOUT_MS = 10_000;

export type AssetCreatorResult =
  | { ok: true; creatorName: string }
  | { ok: false; error: string };

export async function fetchAssetCreator(assetId: string): Promise<AssetCreatorResult> {
  if (!ASSET_ID_PATTERN.test(assetId)) return { ok: false, error: "Asset ID must be digits only, 1 to 20 characters." };
  let response: Response;
  try {
    response = await fetch(`${ASSET_DETAILS_ENDPOINT}/${assetId}/details`, {
      signal: AbortSignal.timeout(TIMEOUT_MS), redirect: "error", credentials: "omit", cache: "no-store",
    });
  } catch { return { ok: false, error: "Could not reach Roblox to fetch the creator." }; }
  if (response.status !== 200) return { ok: false, error: "Roblox did not return creator information for this asset." };
  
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
    return { ok: false, error: "Roblox returned unexpected creator information." };
  }
  if (typeof payload !== "object" || payload === null) return { ok: false, error: "Roblox returned unexpected creator information." };
  const creator = (payload as { Creator?: unknown }).Creator;
  if (typeof creator !== "object" || creator === null) return { ok: false, error: "Roblox returned no creator for this asset." };
  const name = (creator as { Name?: unknown }).Name;
  if (typeof name !== "string" || name.trim() === "") return { ok: false, error: "Roblox returned no creator for this asset." };
  return { ok: true, creatorName: name.trim() };
}
