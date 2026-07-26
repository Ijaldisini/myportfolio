import { TechStackRequest } from '@/types/tech-stack';

import * as repository from '@/repositories/tech-stack.repository';

export function getTechStacksService() {
  return repository.getTechStacks();
}

export function createTechStackService(data: TechStackRequest) {
  return repository.createTechStack(data);
}
