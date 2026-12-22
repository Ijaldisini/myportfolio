import { getProjectsController } from '@/controllers/project.controller';
import { getProjectCategoriesController } from '@/controllers/project-category.controller';

export async function getAllProjects(categoryId?: string) {
  try {
    const projects = await getProjectsController();
    if (!projects || projects.length === 0) {
      return [];
    }

    const mapped = projects.map((p) => ({
      ...p,
      thumbnailUrl: !p.thumbnailUrl || p.thumbnailUrl.includes('example.com') ? '' : p.thumbnailUrl,
    }));

    if (!categoryId || categoryId === 'all') {
      return mapped;
    }

    return mapped.filter((p) => p.categoryId === categoryId);
  } catch (error) {
    console.error('Failed to fetch all projects:', error);
    return [];
  }
}

export async function getProjectCategories() {
  try {
    const categories = await getProjectCategoriesController();
    return categories || [];
  } catch (error) {
    console.error('Failed to fetch project categories:', error);
    return [];
  }
}
