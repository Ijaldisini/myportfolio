import { TechStackRequest } from '@/types/tech-stack';

import * as service from '@/services/tech-stack.service';

export function getTechStacksController() {
  return service.getTechStacksService();
}

export function createTechStackController(data: TechStackRequest) {
  return service.createTechStackService(data);
}
