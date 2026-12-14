// Roblox thumbnail download with SSRF and size guards (no Supabase, no auth, no secrets)
import { isAllowedImageHost, sniffImageType, type SniffedImageType } from "./guards";

const TIMEOUT_MS = 10_000;
const MAX_BYTES = 2 * 1024 * 1024;

export type DownloadedImage = { bytes: Uint8Array; type: SniffedImageType };

export type DownloadResult =
  | { ok: true; image: DownloadedImage }
  | { ok: false; error: string };

export async function downloadThumbnail(imageUrl: string): Promise<DownloadResult> {
  // Guard 1: https only, exact host allowlist, no credentials, no explicit port
  if (!isAllowedImageHost(imageUrl)) {
    return { ok: false, error: "The thumbnail URL is not on an allowed host." };
  }

  let response: Response;
  try {
    response = await fetch(imageUrl, {
      // Guard 2: redirects are not followed, so any 3xx fails the request
      redirect: "error",
      // Guard 3: 10 second timeout; no cookies or credentials are sent
      signal: AbortSignal.timeout(TIMEOUT_MS),
      credentials: "omit",
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "Could not download the thumbnail from Roblox." };
  }

  // Guard 4: HTTP 200 only
  if (response.status !== 200) {
    return { ok: false, error: `Thumbnail download failed (HTTP ${response.status}).` };
  }

  if (!response.body) {
    return { ok: false, error: "Roblox returned an empty thumbnail." };
  }

  // Guard 5: read the body as a stream and abort above 2 MB
  const chunks: Uint8Array[] = [];
  let total = 0;
  const reader = response.body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BYTES) {
        try {
          await reader.cancel();
        } catch {
          // the body is discarded either way
        }
        return { ok: false, error: "The thumbnail is larger than 2 MB." };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, error: "Could not download the thumbnail from Roblox." };
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  // Guard 6: the type comes from magic bytes, never from the content-type header
  const type = sniffImageType(bytes);
  if (!type) {
    return { ok: false, error: "The thumbnail is not a PNG, JPEG, or WebP image." };
  }

  return { ok: true, image: { bytes, type } };
}
