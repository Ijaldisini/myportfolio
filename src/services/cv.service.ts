import * as repository from '@/repositories/cv.repository';

import { CvRequest } from '@/types/cv';

export function getCvService() {
  return repository.getCv();
}

export async function createCvService(data: CvRequest) {
  await repository.deleteAllCv();

  return repository.createCv(data);
}
