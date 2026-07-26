import * as experienceRepository from '@/repositories/experience.repository';

import type { ExperienceRequest } from '@/types/experience';

export async function getExperiencesService() {
  return experienceRepository.getExperiences();
}

export async function getExperienceService(id: string) {
  return experienceRepository.getExperienceById(id);
}

export async function createExperienceService(data: ExperienceRequest) {
  return experienceRepository.createExperience({
    title: data.title,
    company: data.company,
    employmentType: data.employmentType ?? null,
    location: data.location ?? null,
    startDate: new Date(data.startDate),
    endDate: data.endDate ? new Date(data.endDate) : null,
    isCurrent: data.isCurrent,
    description: data.description,
  });
}

export async function updateExperienceService(
  id: string,
  data: ExperienceRequest,
) {
  return experienceRepository.updateExperience(id, {
    title: data.title,
    company: data.company,
    employmentType: data.employmentType ?? null,
    location: data.location ?? null,
    startDate: new Date(data.startDate),
    endDate: data.endDate ? new Date(data.endDate) : null,
    isCurrent: data.isCurrent,
    description: data.description,
  });
}

export async function deleteExperienceService(id: string) {
  return experienceRepository.deleteExperience(id);
}
