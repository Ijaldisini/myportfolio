import { prisma } from '@/lib/prisma/client';

import { CertificateRequest } from '@/types/certificate';

export function getCertificates() {
  return prisma.certificate.findMany({
    select: {
      id: true,
      title: true,
      slug: true,
      issuer: true,
      issueDate: true,
      certificateImageUrl: true,
    },
    orderBy: {
      issueDate: 'desc',
    },
  });
}

export function getCertificateById(id: string) {
  return prisma.certificate.findUnique({
    where: { id },
    select: {
      id: true,
      certificateImageUrl: true,
    },
  });
}

export function countCertificatesUsingImageUrl(imageUrl: string, excludeId?: string): Promise<number> {
  return prisma.certificate.count({
    where: {
      certificateImageUrl: imageUrl,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
}

export function createCertificate(data: CertificateRequest) {
  return prisma.certificate.create({
    data: {
      title: data.title,
      slug: data.slug,
      issuer: data.issuer,
      issueDate: new Date(`${data.issueDate}T00:00:00.000Z`),
      certificateImageUrl: data.certificateImageUrl,
    },
  });
}

export function updateCertificate(id: string, data: CertificateRequest) {
  return prisma.certificate.update({
    where: { id },
    data: {
      title: data.title,
      slug: data.slug,
      issuer: data.issuer,
      issueDate: new Date(`${data.issueDate}T00:00:00.000Z`),
      certificateImageUrl: data.certificateImageUrl,
    },
  });
}

export function deleteCertificate(id: string) {
  return prisma.certificate.delete({ where: { id } });
}
