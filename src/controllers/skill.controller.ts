import * as service from '@/services/skill.service';

import { SkillRequest } from '@/types/skill';

export function getSkillsController() {
  return service.getSkillsService();
}

export function getSkillController(id: string) {
  return service.getSkillService(id);
}

export function createSkillController(data: SkillRequest) {
  return service.createSkillService(data);
}

export function updateSkillController(id: string, data: SkillRequest) {
  return service.updateSkillService(id, data);
}

export function deleteSkillController(id: string) {
  return service.deleteSkillService(id);
}
