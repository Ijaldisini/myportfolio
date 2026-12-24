import * as repository from '@/repositories/certificate.repository';

import { CertificateRequest } from '@/types/certificate';

export function getCertificatesService() {
  return repository.getCertificates();
}

export async function updateCertificateService(id: string, data: CertificateRequest) {
  const existing = await repository.getCertificateById(id);
  const oldImageUrl = existing?.certificateImageUrl ?? '';

  const updated = await repository.updateCertificate(id, data);

  if (data.certificateImageUrl !== oldImageUrl && oldImageUrl) {
    // Shared protection: check if another certificate still references the old URL
    const stillReferencing = await repository.countCertificatesUsingImageUrl(
      oldImageUrl,
      id
    );
    if (stillReferencing === 0) {
      const { deleteCertificateImage } = await import('@/services/storage.service');
      const cleanup = await deleteCertificateImage(oldImageUrl);
      if (!cleanup.success) {
        console.error('Old certificate image cleanup failed for certificate %s: %s', id, cleanup.error);
      }
    } else {
      console.log(
        'Skipping certificate image cleanup for %s: another certificate still references the image.',
        id
      );
    }
  }

  return updated;
}

export async function deleteCertificateService(id: string) {
  const existing = await repository.getCertificateById(id);
  const oldImageUrl = existing?.certificateImageUrl ?? '';

  await repository.deleteCertificate(id);

  if (oldImageUrl) {
    // Shared protection: check if another certificate still references the old URL
    const stillReferencing = await repository.countCertificatesUsingImageUrl(oldImageUrl);
    if (stillReferencing === 0) {
      const { deleteCertificateImage } = await import('@/services/storage.service');
      const cleanup = await deleteCertificateImage(oldImageUrl);
      if (!cleanup.success) {
        console.error('Certificate image cleanup failed after deleting certificate %s: %s', id, cleanup.error);
      }
    } else {
      console.log(
        'Skipping certificate image cleanup after delete %s: another certificate still references the image.',
        id
      );
    }
  }
}

export async function createCertificateService(data: CertificateRequest) {
  try {
    return await repository.createCertificate(data);
  } catch (err) {
    // Clean up orphan uploaded file only if database creation failed
    const uploadedUrl = data.certificateImageUrl;
    const stillReferencing = await repository.countCertificatesUsingImageUrl(uploadedUrl);
    if (stillReferencing === 0) {
      const { deleteCertificateImage } = await import('@/services/storage.service');
      const cleanup = await deleteCertificateImage(uploadedUrl);
      if (!cleanup.success) {
        console.error('Orphan certificate image cleanup failed: %s', cleanup.error);
      }
    }
    throw err;
  }
}

export function getCertificateService(id: string) {
  return repository.getCertificateById(id);
}
