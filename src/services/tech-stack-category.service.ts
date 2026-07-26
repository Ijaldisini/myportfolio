import * as repository from '@/repositories/tech-stack-category.repository';

import { TechStackCategoryRequest } from '@/types/tech-stack-category';

export function getTechStackCategoriesService() {
  return repository.getTechStackCategories();
}

export function createTechStackCategoryService(data: TechStackCategoryRequest) {
  return repository.createTechStackCategory(data);
}
