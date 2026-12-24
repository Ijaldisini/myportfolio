import * as service from '@/services/project.service';

import { ProjectRequest } from '@/types/project';

export function getProjectsController() {
  return service.getProjectsService();
}

export function createProjectController(data: ProjectRequest) {
  return service.createProjectService(data);
}

export function updateProjectController(id: string, data: ProjectRequest) {
  return service.updateProjectService(id, data);
}

export function deleteProjectController(id: string) {
  return service.deleteProjectService(id);
}
