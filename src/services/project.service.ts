import * as repository from '@/repositories/project.repository';

import { ProjectRequest } from '@/types/project';

export function getProjectsService() {
  return repository.getProjects();
}

export function createProjectService(data: ProjectRequest) {
  return repository.createProject(data);
}
