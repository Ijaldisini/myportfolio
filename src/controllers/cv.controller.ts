import * as service from '@/services/cv.service';

import { CvRecord } from '@/types/cv';

export function getCvController() {
  return service.getCvService();
}

export function getCvByIdController(id: string) {
  return service.getCvByIdService(id);
}

export function createCvController(data: { fileName: string; fileUrl: string; fileSize: number }) {
  return service.createCvService(data);
}

export function updateCvController(id: string, data: { fileName?: string; fileUrl?: string; fileSize?: number }) {
  return service.updateCvService(id, data);
}

export function deleteCvController(id: string) {
  return service.deleteCvService(id);
}

export function toCvRecord(cv: unknown): CvRecord {
  return (cv as CvRecord);
}
