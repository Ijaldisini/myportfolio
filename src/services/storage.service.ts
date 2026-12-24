export class ImageUploadError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ImageUploadError';
  }
}

export type ImageUploadPurpose = 'image' | 'certificate-image';

const imageTypeExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
};
const certificateImageTypeExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const maxImageSize = 5 * 1024 * 1024;

export function validateImageUpload(file: File, purpose: ImageUploadPurpose = 'image'): string {
  const allowedTypes = purpose === 'certificate-image' ? certificateImageTypeExtensions : imageTypeExtensions;
  const extension = allowedTypes[file.type];
  if (!extension) {
    throw new ImageUploadError(
      purpose === 'certificate-image'
        ? 'Certificate image must be JPG, PNG, or WEBP.'
        : 'Only JPG, PNG, WEBP, and SVG images are supported.',
      415,
    );
  }

  if (file.size > maxImageSize) {
    throw new ImageUploadError('Image must be 5 MB or smaller.', 413);
  }

  return extension;
}

export async function uploadImageService(file: File, purpose: ImageUploadPurpose = 'image') {
  const extension = validateImageUpload(file, purpose);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isValidImageContent(bytes, file.type)) {
    throw new ImageUploadError('Image content does not match its MIME type.', 415);
  }

  const { uploadImage } = await import('@/repositories/storage.repository');
  return uploadImage(file, extension, purpose);
}

export async function deleteCertificateImage(imageUrl: string): Promise<{ success: boolean; error?: string }> {
  const { extractObjectPath, deleteObject } = await import('@/repositories/storage.repository');
  const objectPath = extractObjectPath(imageUrl);
  if (!objectPath) {
    return { success: false, error: 'Invalid or unsafe certificate image URL.' };
  }
  return deleteObject(objectPath);
}

export function uploadUrlToObjectPath(url: string): string | null {
  try {
    const parsed = new URL(url);
    const configuredUrl = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!);
    if (parsed.hostname !== configuredUrl.hostname) return null;
    if (!parsed.pathname.startsWith('/storage/v1/object/public/')) return null;
    const match = parsed.pathname.match(/^\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/);
    if (!match) return null;
    const bucket = match[1];
    const objectPath = match[2];
    if (bucket !== 'certificates') return null;
    if (!objectPath || objectPath.startsWith('/')) return null;
    return objectPath;
  } catch {
    return null;
  }
}

function isValidImageContent(bytes: Uint8Array, mimeType: string): boolean {
  if (mimeType === 'image/jpeg') {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return bytes.length >= 8 && bytes.slice(0, 8).every((byte, index) => byte === [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a][index]);
  }
  if (mimeType === 'image/webp') {
    return bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
  }
  return mimeType === 'image/svg+xml' && new TextDecoder().decode(bytes).trimStart().startsWith('<svg');
}
