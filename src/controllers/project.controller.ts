import * as service from '@/services/project.service';

import { ProjectRequest } from '@/types/project';

export function getProjectsController() {
  return service.getProjectsService();
}

export function createProjectController(data: ProjectRequest) {
  return service.createProjectService(data);
}
