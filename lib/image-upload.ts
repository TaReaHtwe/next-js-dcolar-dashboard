import sharp from 'sharp';

// Template and stamp artwork must retain precise pixels and alpha for Flutter.
const artwork = new Set(['path', 'cardTemplateFront', 'cardTemplateBg', 'stampPath']);
export async function encodeDashboardImage(input: Buffer, field: string) {
  const image = sharp(input, { limitInputPixels: 4096 * 4096, failOn: 'warning' });
  const metadata = await image.metadata();
  if (!['png', 'jpeg', 'webp'].includes(metadata.format ?? '') ||
      !metadata.width || !metadata.height || metadata.width > 4096 || metadata.height > 4096 ||
      (metadata.pages ?? 1) !== 1) {
    throw new Error('Use a static PNG, JPEG or WebP image up to 4096 × 4096 pixels');
  }
  // No resizing: coordinate layouts refer to the uploaded image's dimensions.
  const output = await image.rotate().webp({lossless: artwork.has(field), quality: 82, alphaQuality: 100, effort: 4}).toBuffer();
  if (output.length > 5 * 1024 * 1024) throw new Error('Converted image exceeds 5 MB; choose a smaller image');
  return output;
}
