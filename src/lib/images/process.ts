import sharp from "sharp";

// Process image: EXIF rotate, resize to 1200px max, WebP quality 80
export async function processRimImage(input: Buffer): Promise<{ full: Buffer; thumb: Buffer }> {
  // Full preview: max 1200px longest side, quality 80
  const full = await sharp(input)
    .rotate() // EXIF rotation
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80, effort: 6 })
    .toBuffer();

  // Thumbnail: max 400px longest side, quality 75
  const thumb = await sharp(input)
    .rotate() // EXIF rotation
    .resize({ width: 400, height: 400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 75, effort: 6 })
    .toBuffer();

  return { full, thumb };
}
