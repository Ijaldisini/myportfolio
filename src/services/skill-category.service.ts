import * as repository from '@/repositories/skill-category.repository';

import { SkillCategoryRequest } from '@/types/skill-category';

export function getSkillCategoriesService() {
  return repository.getSkillCategories();
}

export function createSkillCategoryService(data: SkillCategoryRequest) {
  return repository.createSkillCategory(data);
}
