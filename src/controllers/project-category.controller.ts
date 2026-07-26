import * as service from '@/services/project-category.service';

export function getProjectCategoriesController() {
  return service.getProjectCategoriesService();
}

export function createProjectCategoryController(name: string) {
  return service.createProjectCategoryService(name);
}
