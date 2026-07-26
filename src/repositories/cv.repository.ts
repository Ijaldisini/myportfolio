import { prisma } from '@/lib/prisma/client';

import { CvRequest } from '@/types/cv';

export function getCv() {
  return prisma.cv.findFirst({
    orderBy: {
      uploadedAt: 'desc',
    },
  });
}

export function createCv(data: CvRequest) {
  return prisma.cv.create({
    data: {
      fileName: data.fileName,
      fileUrl: data.fileUrl,
      fileSize: data.fileSize,
    },
  });
}

export function deleteAllCv() {
  return prisma.cv.deleteMany();
}
