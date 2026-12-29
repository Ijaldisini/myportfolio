import { deleteObject, extractObjectPath, uploadImage } from '@/repositories/storage.repository';
import { UPLOAD_FILE_MAX_BYTES } from '@/lib/upload-limits';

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
};
const certificateImageTypeExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function validateImageUpload(file: File, purpose: ImageUploadPurpose = 'image'): string {
  const allowedTypes = purpose === 'certificate-image' ? certificateImageTypeExtensions : imageTypeExtensions;
  const extension = allowedTypes[file.type];
  if (!extension) {
    throw new ImageUploadError(
      purpose === 'certificate-image'
        ? 'Certificate image must be JPG, PNG, or WEBP.'
        : 'Only JPG, PNG, and WEBP images are supported.',
      415,
    );
  }

  if (file.size > UPLOAD_FILE_MAX_BYTES) {
    throw new ImageUploadError('Image must be 4 MiB or smaller.', 413);
  }

  const fileExtension = file.name.split('.').pop()?.toLowerCase();
  if (!file.name.includes('.') || (fileExtension !== extension && !(extension === 'jpg' && fileExtension === 'jpeg'))) {
    throw new ImageUploadError('File extension does not match its MIME type.', 415);
  }

  return extension;
}

export async function uploadImageService(file: File, purpose: ImageUploadPurpose = 'image') {
  const extension = validateImageUpload(file, purpose);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isValidImageContent(bytes, file.type)) {
    throw new ImageUploadError('Image content does not match its MIME type.', 415);
  }

  return uploadImage(file, extension, purpose);
}

export async function deleteCertificateImage(imageUrl: string): Promise<{ success: boolean; error?: string }> {
  const objectPath = extractObjectPath(imageUrl);
  if (!objectPath) {
    return { success: false, error: 'Invalid or unsafe certificate image URL.' };
  }
  return deleteObject(objectPath);
}

function isValidImageContent(bytes: Uint8Array, mimeType: string): boolean {
  if (mimeType === 'image/jpeg') {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return bytes.length >= 8 && bytes.slice(0, 8).every((byte, index) => byte === [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a][index]);
  }
  if (mimeType === 'image/webp') {
    if (bytes.length < 20 || String.fromCharCode(...bytes.slice(0, 4)) !== 'RIFF' ||
        String.fromCharCode(...bytes.slice(8, 12)) !== 'WEBP') return false;
    const riffLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(4, true);
    return riffLength === bytes.length - 8 && ['VP8 ', 'VP8L', 'VP8X'].includes(String.fromCharCode(...bytes.slice(12, 16)));
  }
  return false;
}
