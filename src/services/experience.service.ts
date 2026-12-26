import * as experienceRepository from '@/repositories/experience.repository';

import type { ExperienceRequest } from '@/types/experience';

const parseUtcDate = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00.000Z`);

export async function getExperiencesService() {
  return experienceRepository.getExperiences();
}

export async function getExperienceService(id: string) {
  return experienceRepository.getExperienceById(id);
}

export async function createExperienceService(data: ExperienceRequest) {
  return experienceRepository.createExperience({
    title: data.title.trim(),
    company: data.company.trim(),
    employmentType: data.employmentType?.trim() || null,
    location: data.location?.trim() || null,
    startDate: parseUtcDate(data.startDate),
    endDate: data.isCurrent || !data.endDate ? null : parseUtcDate(data.endDate),
    isCurrent: data.isCurrent,
    description: data.description.trim(),
  });
}

export async function updateExperienceService(
  id: string,
  data: ExperienceRequest,
) {
  return experienceRepository.updateExperience(id, {
    title: data.title.trim(),
    company: data.company.trim(),
    employmentType: data.employmentType?.trim() || null,
    location: data.location?.trim() || null,
    startDate: parseUtcDate(data.startDate),
    endDate: data.isCurrent || !data.endDate ? null : parseUtcDate(data.endDate),
    isCurrent: data.isCurrent,
    description: data.description.trim(),
  });
}

export async function deleteExperienceService(id: string) {
  return experienceRepository.deleteExperience(id);
}
