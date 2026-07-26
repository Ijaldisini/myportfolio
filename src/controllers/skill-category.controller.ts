import * as service from '@/services/skill-category.service';

import { SkillCategoryRequest } from '@/types/skill-category';

export function getSkillCategoriesController() {
  return service.getSkillCategoriesService();
}

export function createSkillCategoryController(data: SkillCategoryRequest) {
  return service.createSkillCategoryService(data);
}
