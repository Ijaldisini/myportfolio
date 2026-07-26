import * as repository from '@/repositories/skill.repository';

import { SkillRequest } from '@/types/skill';

export function getSkillsService() {
  return repository.getSkills();
}

export function createSkillService(data: SkillRequest) {
  return repository.createSkill(data);
}
