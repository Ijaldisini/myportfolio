import * as experienceService from '@/services/experience.service';

import type { ExperienceRequest } from '@/types/experience';

export async function getExperiencesController() {
  return experienceService.getExperiencesService();
}

export async function getExperienceController(id: string) {
  return experienceService.getExperienceService(id);
}

export async function createExperienceController(data: ExperienceRequest) {
  return experienceService.createExperienceService(data);
}

export async function updateExperienceController(
  id: string,
  data: ExperienceRequest,
) {
  return experienceService.updateExperienceService(id, data);
}

export async function deleteExperienceController(id: string) {
  return experienceService.deleteExperienceService(id);
}
