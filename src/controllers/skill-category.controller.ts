import * as service from '@/services/skill-category.service';

import { SkillCategoryRequest } from '@/types/skill-category';

export function getSkillCategoriesController() {
  return service.getSkillCategoriesService();
}

export function getSkillCategoryController(id: string) {
  return service.getSkillCategoryService(id);
}

export function createSkillCategoryController(data: SkillCategoryRequest) {
  return service.createSkillCategoryService(data);
}

export function updateSkillCategoryController(id: string, data: SkillCategoryRequest) {
  return service.updateSkillCategoryService(id, data);
}

export function deleteSkillCategoryController(id: string) {
  return service.deleteSkillCategoryService(id);
}
