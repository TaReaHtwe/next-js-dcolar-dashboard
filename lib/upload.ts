import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import sharp from 'sharp';

/**
 * Saves an uploaded image file to {UPLOAD_ROOT}/img_src/{subfolder}/ as a .webp
 * file and returns the *web* path to store in the database, e.g.
 * "/img_src/Tenant/img_20260717_1752739200123.webp".
 *
 * Where that lands on disk depends on IMG_UPLOAD_ROOT:
 *  - Not set (default, local dev): writes under Next's `public/` folder, so
 *    Next.js serves the file itself at the same "/img_src/..." path.
 *  - Set (e.g. production): writes under that directory instead, e.g.
 *    IMG_UPLOAD_ROOT="/var/www" writes to /var/www/img_src/Tenant/... — for
 *    this to be reachable at the "/img_src/..." URL, your web server
 *    (nginx/apache) needs to already be serving that directory at that path,
 *    the same way it does for the app's other /img_src/* assets.
 */
const UPLOAD_ROOT = process.env.IMG_UPLOAD_ROOT?.trim() || path.join(process.cwd(), 'public');

// Guards against two uploads in the same request landing on the exact same
// millisecond (e.g. front/bg/stamp uploaded together) and colliding on disk.
let uploadCounter = 0;

export async function saveUploadedImage(file: File, subfolder: string): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`"${file.name}" is not an image file.`);
  }

  const arrayBuffer = await file.arrayBuffer();
  const inputBuffer = Buffer.from(arrayBuffer);

  let webpBuffer: Buffer;
  try {
    webpBuffer = await sharp(inputBuffer).webp({ quality: 90 }).toBuffer();
  } catch {
    throw new Error(`Could not process "${file.name}" as an image.`);
  }

  const now = new Date();
  const yyyymmdd =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');
  const timemilisec = Date.now() * 1000 + (uploadCounter++ % 1000);

  const filename = `img_${yyyymmdd}_${timemilisec}.webp`;
  const relativeDir = path.posix.join('img_src', subfolder);
  const diskDir = path.join(UPLOAD_ROOT, relativeDir);

  await mkdir(diskDir, { recursive: true });
  await writeFile(path.join(diskDir, filename), webpBuffer);

  return `/${relativeDir}/${filename}`;
}

/**
 * Resolves the value to store for an image path field from a form submission:
 * - if a new file was uploaded (fileField), it's converted to .webp and saved
 * - otherwise falls back to the existing path carried in a hidden input (pathField)
 * Returns undefined if there's neither a new file nor an existing path, letting
 * normal (zod) validation report "required" as appropriate.
 */
export async function resolveImagePathField(
  formData: FormData,
  fileField: string,
  pathField: string,
  subfolder: string
): Promise<string | undefined> {
  const file = formData.get(fileField);
  if (file instanceof File && file.size > 0) {
    return saveUploadedImage(file, subfolder);
  }
  const existing = formData.get(pathField);
  return typeof existing === 'string' && existing.length > 0 ? existing : undefined;
}
