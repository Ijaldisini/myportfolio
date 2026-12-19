import { getExperiencesController } from '@/controllers/experience.controller';

export async function getExperience() {
  return getExperiencesController();
}
