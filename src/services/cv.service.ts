import { prisma } from '@/lib/prisma/client';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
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
  if (file.size > MAX_FILE_SIZE) {
    throw new CvUploadError('File must be 10 MB or smaller.', 413);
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
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
    const configuredUrl = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!);
    if (parsed.hostname !== configuredUrl.hostname) return null;
    if (!parsed.pathname.startsWith('/storage/v1/object/public/')) return null;
    const match = parsed.pathname.match(/^\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/);
    if (!match) return null;
    const bucket = match[1];
    const objectPath = match[2];
    // Only the cv bucket may be touched by CV cleanup.
    if (bucket !== CV_BUCKET) return null;
    if (!objectPath || objectPath.startsWith('/')) return null;
    // Reject traversal and suspicious segments.
    const segments = objectPath.split('/');
    if (
      segments.some(
        (seg) =>
          seg === '..' ||
          seg === '.' ||
          seg.includes('\x00') ||
          seg.includes('%00'),
      )
    ) {
      return null;
    }
    return objectPath;
  } catch {
    return null;
  }
}

export async function uploadCvFile(
  file: File,
): Promise<{ fileName: string; fileUrl: string; fileSize: number }> {
  await validatePdf(file);

  const { createClient } = await import('@supabase/supabase-js');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new CvUploadError('Server storage upload requires SUPABASE_SERVICE_ROLE_KEY.', 500);
  }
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
    throw new CvUploadError('Upload failed: ' + (error.message || 'Unknown error'), 500);
  }

  const { data } = supabase.storage.from(CV_BUCKET).getPublicUrl(storagePath);

  return { fileName: file.name, fileUrl: data.publicUrl, fileSize: file.size };
}

export async function deleteCvFile(fileUrl: string): Promise<{ success: boolean; error?: string }> {
  const objectPath = extractObjectPath(fileUrl);
  if (!objectPath) {
    return { success: false, error: 'Invalid or unsafe CV file URL.' };
  }

  const { createClient } = await import('@supabase/supabase-js');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error('CV storage cleanup skipped: SUPABASE_SERVICE_ROLE_KEY missing.');
    return { success: false, error: 'Storage cleanup unavailable.' };
  }

  try {
    const supabase = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error } = await supabase.storage.from(CV_BUCKET).remove([objectPath]);
    if (error) {
      console.error('CV storage cleanup failed for path %s: %s', objectPath, error.message);
      return { success: false, error: error.message || 'Unknown error' };
    }
    return { success: true };
  } catch (err) {
    console.error('CV storage cleanup failed for path %s', objectPath);
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

export function getCvService() {
  return prisma.cv.findMany({
    orderBy: [{ uploadedAt: 'desc' }],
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
  data: { fileName?: string; fileUrl?: string; fileSize?: number },
) {
  const existing = await prisma.cv.findUnique({ where: { id } });
  if (!existing) {
    throw new Error('CV not found.');
  }

  const updateData: Record<string, unknown> = {};
  if (data.fileName !== undefined) updateData.fileName = data.fileName;
  if (data.fileUrl !== undefined) {
    updateData.fileUrl = data.fileUrl;
    // Replacing the PDF refreshes the upload timestamp.
    updateData.uploadedAt = new Date();
  }
  if (data.fileSize !== undefined) updateData.fileSize = BigInt(data.fileSize);

  return prisma.cv.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteCvService(id: string) {
  const existing = await prisma.cv.findUnique({ where: { id } });
  if (!existing) {
    throw new Error('CV not found.');
  }

  const deleted = await prisma.cv.delete({ where: { id } });
  if (existing.fileUrl) {
    const cleanup = await deleteCvFile(existing.fileUrl);
    if (!cleanup.success) {
      console.error('CV file cleanup failed after deleting CV %s: %s', id, cleanup.error);
    }
  }
  return deleted;
}