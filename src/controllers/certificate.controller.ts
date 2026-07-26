import * as service from '@/services/certificate.service';

import { CertificateRequest } from '@/types/certificate';

export function getCertificatesController() {
  return service.getCertificatesService();
}

export function createCertificateController(data: CertificateRequest) {
  return service.createCertificateService(data);
}
