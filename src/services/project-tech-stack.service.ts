import * as repository from '@/repositories/project-tech-stack.repository';

import { ProjectTechStackRequest } from '@/types/project-tech-stack';

export function getProjectTechStacksService() {
  return repository.getProjectTechStacks();
}

export function createProjectTechStackService(data: ProjectTechStackRequest) {
  return repository.createProjectTechStack(data);
}
