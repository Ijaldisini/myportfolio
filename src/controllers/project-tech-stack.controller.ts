import * as service from '@/services/project-tech-stack.service';

import { ProjectTechStackRequest } from '@/types/project-tech-stack';

export function getProjectTechStacksController() {
  return service.getProjectTechStacksService();
}

export function createProjectTechStackController(
  data: ProjectTechStackRequest,
) {
  return service.createProjectTechStackService(data);
}
