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

export function createCertificate(data: CertificateRequest) {
  return prisma.certificate.create({
    data: {
      title: data.title,
      slug: data.slug,
      issuer: data.issuer,
      issueDate: new Date(data.issueDate),
      credentialUrl: data.credentialUrl ?? null,
      certificateImageUrl: data.certificateImageUrl,
    },
  });
}
