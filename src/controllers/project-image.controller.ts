import * as service from '@/services/project-image.service';

import { ProjectImageRequest } from '@/types/project-image';

export function getProjectImagesController() {
  return service.getProjectImagesService();
}

export function createProjectImageController(data: ProjectImageRequest) {
  return service.createProjectImageService(data);
}
