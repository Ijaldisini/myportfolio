import * as repository from '@/repositories/certificate.repository';

import { CertificateRequest } from '@/types/certificate';

export function getCertificatesService() {
  return repository.getCertificates();
}

export function createCertificateService(data: CertificateRequest) {
  return repository.createCertificate(data);
}
