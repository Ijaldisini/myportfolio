import * as service from '@/services/tech-stack-category.service';

import { TechStackCategoryRequest } from '@/types/tech-stack-category';

export function getTechStackCategoriesController() {
  return service.getTechStackCategoriesService();
}

export function createTechStackCategoryController(
  data: TechStackCategoryRequest,
) {
  return service.createTechStackCategoryService(data);
}
