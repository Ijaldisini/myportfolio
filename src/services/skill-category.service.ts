import * as repository from '@/repositories/skill-category.repository';

import { SkillCategoryRequest } from '@/types/skill-category';

export class SkillCategoryDomainError extends Error {
  status: number;
  field?: string;

  constructor(message: string, status = 400, field?: string) {
    super(message);
    this.name = 'SkillCategoryDomainError';
    this.status = status;
    this.field = field;
  }
}

export function getSkillCategoriesService() {
  return repository.getSkillCategories();
}

export function getSkillCategoryService(id: string) {
  return repository.getSkillCategoryById(id);
}

export async function createSkillCategoryService(data: SkillCategoryRequest) {
  const trimmedName = data.name.trim();
  const duplicate = await repository.findSkillCategoryByNameInsensitive(trimmedName);
  if (duplicate) {
    throw new SkillCategoryDomainError('Skill category already exists.', 409, 'name');
  }

  return repository.createSkillCategory({
    name: trimmedName,
  });
}

export async function updateSkillCategoryService(id: string, data: SkillCategoryRequest) {
  const existing = await repository.getSkillCategoryById(id);
  if (!existing) {
    throw new SkillCategoryDomainError('Skill category not found.', 404);
  }

  const trimmedName = data.name.trim();
  const duplicate = await repository.findSkillCategoryByNameInsensitive(trimmedName, id);
  if (duplicate) {
    throw new SkillCategoryDomainError('Skill category already exists.', 409, 'name');
  }

  return repository.updateSkillCategory(id, {
    name: trimmedName,
  });
}

export async function deleteSkillCategoryService(id: string) {
  const existing = await repository.getSkillCategoryById(id);
  if (!existing) {
    throw new SkillCategoryDomainError('Skill category not found.', 404);
  }

  if (existing.skills.length > 0) {
    throw new SkillCategoryDomainError(
      'Cannot delete a category that still contains skills. Reassign or delete those skills first.',
      409,
    );
  }

  return repository.deleteSkillCategory(id);
}
