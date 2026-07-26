import * as service from '@/services/cv.service';

import { CvRequest } from '@/types/cv';

export function getCvController() {
  return service.getCvService();
}

export function createCvController(data: CvRequest) {
  return service.createCvService(data);
}
