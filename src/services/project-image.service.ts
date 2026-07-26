import * as repository from '@/repositories/project-image.repository';

import { ProjectImageRequest } from '@/types/project-image';

export function getProjectImagesService() {
  return repository.getProjectImages();
}

export function createProjectImageService(data: ProjectImageRequest) {
  return repository.createProjectImage(data);
}
