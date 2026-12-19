import sharp from "sharp";
import { sniffImageType } from "@/lib/roblox/guards";

// Process image: EXIF rotate, resize to 1200px max, WebP quality 80
export async function processRimImage(input: Buffer): Promise<{ full: Buffer; thumb: Buffer }> {
  if (!sniffImageType(input)) {
    throw new Error("Unsupported image format.");
  }

  // Full preview: max 1200px longest side, quality 80
  const full = await sharp(input, { limitInputPixels: 40_000_000 })
    .rotate() // EXIF rotation
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80, effort: 6 })
    .toBuffer();

  // Thumbnail: max 400px longest side, quality 75
  const thumb = await sharp(input, { limitInputPixels: 40_000_000 })
    .rotate() // EXIF rotation
    .resize({ width: 400, height: 400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 75, effort: 6 })
    .toBuffer();

  return { full, thumb };
}
