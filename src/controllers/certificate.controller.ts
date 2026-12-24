import * as service from '@/services/certificate.service';

import { CertificateRequest } from '@/types/certificate';

export function getCertificatesController() {
  return service.getCertificatesService();
}

export function createCertificateController(data: CertificateRequest) {
  return service.createCertificateService(data);
}

export function updateCertificateController(id: string, data: CertificateRequest) {
  return service.updateCertificateService(id, data);
}

export function deleteCertificateController(id: string) {
  return service.deleteCertificateService(id);
}
