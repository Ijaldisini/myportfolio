import * as repository from '@/repositories/skill.repository';
import * as categoryRepository from '@/repositories/skill-category.repository';

import { SkillRequest } from '@/types/skill';

export class SkillDomainError extends Error {
  status: number;
  field?: string;

  constructor(message: string, status = 400, field?: string) {
    super(message);
    this.name = 'SkillDomainError';
    this.status = status;
    this.field = field;
  }
}

export function getSkillsService() {
  return repository.getSkills();
}

export function getSkillService(id: string) {
  return repository.getSkillById(id);
}

export async function createSkillService(data: SkillRequest) {
  const category = await categoryRepository.getSkillCategoryById(data.categoryId);
  if (!category) {
    throw new SkillDomainError('Selected skill category does not exist.', 400, 'categoryId');
  }

  const trimmedName = data.name.trim();
  const duplicate = await repository.findSkillByNameInsensitive(trimmedName);
  if (duplicate) {
    throw new SkillDomainError('A skill with this name already exists.', 409, 'name');
  }

  return repository.createSkill({
    categoryId: data.categoryId,
    name: trimmedName,
    iconName: data.iconName.trim(),
  });
}

export async function updateSkillService(id: string, data: SkillRequest) {
  const existing = await repository.getSkillById(id);
  if (!existing) {
    throw new SkillDomainError('Skill not found.', 404);
  }

  const category = await categoryRepository.getSkillCategoryById(data.categoryId);
  if (!category) {
    throw new SkillDomainError('Selected skill category does not exist.', 400, 'categoryId');
  }

  const trimmedName = data.name.trim();
  const duplicate = await repository.findSkillByNameInsensitive(trimmedName, id);
  if (duplicate) {
    throw new SkillDomainError('A skill with this name already exists.', 409, 'name');
  }

  return repository.updateSkill(id, {
    categoryId: data.categoryId,
    name: trimmedName,
    iconName: data.iconName.trim(),
  });
}

export async function deleteSkillService(id: string) {
  const existing = await repository.getSkillById(id);
  if (!existing) {
    throw new SkillDomainError('Skill not found.', 404);
  }

  return repository.deleteSkill(id);
}
