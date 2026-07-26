import * as repository from '@/repositories/project-category.repository';

export function getProjectCategoriesService() {
  return repository.getProjectCategories();
}

export function createProjectCategoryService(name: string) {
  return repository.createProjectCategory(name);
}
