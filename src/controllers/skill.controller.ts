import * as service from '@/services/skill.service';

import { SkillRequest } from '@/types/skill';

export function getSkillsController() {
  return service.getSkillsService();
}

export function createSkillController(data: SkillRequest) {
  return service.createSkillService(data);
}
