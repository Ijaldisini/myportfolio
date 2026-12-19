import { getSkillsController } from '@/controllers/skill.controller';

export async function getSkill() {
  return getSkillsController();
}
