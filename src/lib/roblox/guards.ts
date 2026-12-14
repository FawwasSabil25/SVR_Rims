// Pure guards for the Roblox thumbnail import (no network, no Supabase)

// Asset ID rule (D3): digits only, 1 to 20 characters
export const ASSET_ID_PATTERN = /^[0-9]{1,20}$/;

// Exact host allowlist (R4). Never widen this to endsWith or includes.
const ALLOWED_IMAGE_HOSTS = new Set(["tr.rbxcdn.com", "t6.rbxcdn.com"]);

export type SniffedImageType = "png" | "jpeg" | "webp";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const RIFF_SIGNATURE = [0x52, 0x49, 0x46, 0x46]; // "RIFF"
const WEBP_SIGNATURE = [0x57, 0x45, 0x42, 0x50]; // "WEBP"

// https only, no credentials, no explicit port, and the hostname must match the allowlist exactly
export function isAllowedImageHost(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;
  if (parsed.username !== "" || parsed.password !== "") return false;
  if (parsed.port !== "") return false;
  return ALLOWED_IMAGE_HOSTS.has(parsed.hostname);
}

// Bounds-safe signature comparison at an offset
function matchesAt(bytes: Uint8Array, signature: number[], offset: number): boolean {
  if (bytes.length < offset + signature.length) return false;
  return signature.every((byte, i) => bytes[offset + i] === byte);
}

// Identify the image type from magic bytes only; header and extension are ignored
export function sniffImageType(bytes: Uint8Array): SniffedImageType | null {
  if (matchesAt(bytes, PNG_SIGNATURE, 0)) return "png";
  if (matchesAt(bytes, JPEG_SIGNATURE, 0)) return "jpeg";
  if (matchesAt(bytes, RIFF_SIGNATURE, 0) && matchesAt(bytes, WEBP_SIGNATURE, 8)) return "webp";
  return null;
}
