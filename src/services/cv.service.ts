import { validateSupabaseConfig } from '@/lib/env';
import { managedObjectPath } from '@/lib/managed-storage-url';
import { UPLOAD_FILE_MAX_BYTES } from '@/lib/upload-limits';
import { prisma } from '@/lib/prisma/client';

const CV_BUCKET = 'cv';
const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-

export class CvUploadError extends Error {
  constructor(message: string, readonly status: number = 400) {
    super(message);
    this.name = 'CvUploadError';
  }
}

async function validatePdf(file: File): Promise<void> {
  if (!(file instanceof File)) {
    throw new CvUploadError('No file provided.', 400);
  }
  if (file.type !== 'application/pdf') {
    throw new CvUploadError('File must be a PDF.', 415);
  }
  if (file.size > UPLOAD_FILE_MAX_BYTES) {
    throw new CvUploadError('File must be 4 MiB or smaller.', 413);
  }

  const fileName = file.name;
  if (!fileName.toLowerCase().endsWith('.pdf')) {
    throw new CvUploadError('File must have a .pdf extension.', 415);
  }
  // Reject path traversal and unsafe filename segments.
  if (
    fileName.includes('/') ||
    fileName.includes('\\') ||
    fileName.includes('..') ||
    fileName.includes('\x00')
  ) {
    throw new CvUploadError('Invalid file name.', 400);
  }

  const header = new Uint8Array(await file.slice(0, PDF_SIGNATURE.length).arrayBuffer());
  const isPdfSignature =
    header.length === PDF_SIGNATURE.length &&
    PDF_SIGNATURE.every((byte, index) => header[index] === byte);
  if (!isPdfSignature) {
    throw new CvUploadError('File content is not a valid PDF.', 415);
  }
}

function extractObjectPath(url: string): string | null {
  const path = managedObjectPath(url, CV_BUCKET);
  return path && /\.pdf$/i.test(path) ? path : null;
}

function cvStorageConfig() {
  return validateSupabaseConfig(
    process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, 'SUPABASE_SERVICE_ROLE_KEY',
  );
}

export async function uploadCvFile(
  file: File,
): Promise<{ fileName: string; fileUrl: string; fileSize: number }> {
  await validatePdf(file);

  let config: ReturnType<typeof validateSupabaseConfig>;
  try {
    config = cvStorageConfig();
  } catch {
    throw new CvUploadError('Server storage upload is not configured.', 500);
  }
  const [url, serviceKey] = config;
  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Unique path per upload via UUID. No cv/ prefix: the bucket is already cv.
  const storagePath = `${crypto.randomUUID()}.pdf`;

  const { error } = await supabase.storage.from(CV_BUCKET).upload(storagePath, file, {
    contentType: 'application/pdf',
    upsert: false,
  });

  if (error) {
    throw new CvUploadError('CV storage upload failed.', 502);
  }

  const { data } = supabase.storage.from(CV_BUCKET).getPublicUrl(storagePath);

  return { fileName: file.name, fileUrl: data.publicUrl, fileSize: file.size };
}

export async function deleteCvFile(fileUrl: string): Promise<{ success: boolean; error?: string }> {
  const objectPath = extractObjectPath(fileUrl);
  if (!objectPath) {
    return { success: false, error: 'Invalid or unsafe CV file URL.' };
  }

  let config: ReturnType<typeof validateSupabaseConfig>;
  try {
    config = cvStorageConfig();
  } catch {
    console.error('CV storage cleanup skipped: invalid configuration.');
    return { success: false, error: 'Storage cleanup unavailable.' };
  }

  try {
    const [url, serviceKey] = config;
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error } = await supabase.storage.from(CV_BUCKET).remove([objectPath]);
    // Removing an absent object returns an empty successful result.
    if (!error) return { success: true };
  } catch {
    // Transport failures are not proof that the object is absent.
  }
  return { success: false, error: 'Storage cleanup failed.' };
}

export function getCvService() {
  return prisma.cv.findMany({
    orderBy: [{ uploadedAt: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
  });
}

export function getCvByIdService(id: string) {
  return prisma.cv.findUnique({ where: { id } });
}

export async function createCvService(data: { fileName: string; fileUrl: string; fileSize: number }) {
  return prisma.cv.create({
    data: {
      fileName: data.fileName,
      fileUrl: data.fileUrl,
      fileSize: BigInt(data.fileSize),
      uploadedAt: new Date(),
    },
  });
}

export async function updateCvService(
  id: string,
  data: { fileName?: string; fileUrl?: string; fileSize?: number; previousFileUrl?: string },
) {

  const updateData: Record<string, unknown> = {};
  if (data.fileName !== undefined) updateData.fileName = data.fileName;
  if (data.fileUrl !== undefined) {
    updateData.fileUrl = data.fileUrl;
    // Replacing the PDF refreshes the upload timestamp.
    updateData.uploadedAt = new Date();
  }
  if (data.fileSize !== undefined) updateData.fileSize = BigInt(data.fileSize);

  return prisma.cv.update({
    where: { id, ...(data.previousFileUrl !== undefined ? { fileUrl: data.previousFileUrl } : {}) },
    data: updateData,
  });
}

export async function cleanupRetiredCvFile(fileUrl: string): Promise<string | undefined> {
  try {
    // Legacy rows can point at the same object. Mutations only introduce fresh upload URLs.
    const reference = await prisma.cv.findFirst({ where: { fileUrl }, select: { id: true } });
    if (reference) return;
    const cleanup = await deleteCvFile(fileUrl);
    if (cleanup.success) return;
    console.error('Retired CV cleanup skipped or failed: %s', cleanup.error);
  } catch {
    console.error('Retired CV cleanup failed.');
  }
  return 'CV metadata was saved, but storage cleanup could not be completed.';
}

export async function deleteCvService(id: string) {
  const existing = await prisma.cv.findUnique({ where: { id } });
  if (!existing) throw new CvUploadError('CV not found.', 404);

  const { fileUrl } = existing;
  if (fileUrl) {
    const reference = await prisma.cv.findFirst({
      where: { fileUrl, id: { not: id } },
      select: { id: true },
    });
    if (!reference) {
      const cleanup = await deleteCvFile(fileUrl);
      if (!cleanup.success) throw new CvUploadError('Storage cleanup failed; CV metadata was retained.', 502);
    }
  }

  // Avoid deleting a replacement installed while storage cleanup was in flight.
  await prisma.cv.delete({ where: { id, fileUrl } });
}