import { getCertificatesController } from '@/controllers/certificate.controller';

export async function getCertificate() {
    return getCertificatesController();
}