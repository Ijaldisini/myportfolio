import { prisma } from '@/lib/prisma/client';

import type { CvRecord } from '@/types/cv';

export function mapCv(cv: unknown): CvRecord {
  const c = cv as Record<string, unknown>;
  return {
    id: String(c.id ?? ''),
    fileName: String(c.fileName ?? ''),
    fileUrl: String(c.fileUrl ?? ''),
    fileSize: c.fileSize != null ? Number(c.fileSize) : null,
    uploadedAt: c.uploadedAt ? String(c.uploadedAt) : null,
    createdAt: String(c.createdAt ?? ''),
    updatedAt: String(c.updatedAt ?? ''),
  };
}

export function getAllCv() {
  return prisma.cv.findMany({
    orderBy: [{ uploadedAt: 'desc' }],
  });
}

export function getCvById(id: string) {
  return prisma.cv.findUnique({ where: { id } });
}

export function createCv(data: { fileName: string; fileUrl: string; fileSize: bigint }) {
  return prisma.cv.create({
    data: {
      fileName: data.fileName,
      fileUrl: data.fileUrl,
      fileSize: data.fileSize,
      uploadedAt: new Date(),
    },
  });
}

export function updateCv(id: string, data: { fileName?: string; fileUrl?: string; fileSize?: bigint }) {
  const updateData: Record<string, unknown> = {};
  if (data.fileName !== undefined) updateData.fileName = data.fileName;
  if (data.fileUrl !== undefined) updateData.fileUrl = data.fileUrl;
  if (data.fileSize !== undefined) updateData.fileSize = data.fileSize;

  return prisma.cv.update({
    where: { id },
    data: updateData,
  });
}

export function deleteCv(id: string) {
  return prisma.cv.delete({ where: { id } });
}
