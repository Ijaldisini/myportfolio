import { getProjectsController } from '@/controllers/project.controller';

export async function getProject() {
  try {
    const projects = await getProjectsController();
    if (!projects || projects.length === 0) {
      return [];
    }
    // Filter featured projects and limit to max 6, ordered by displayOrder
    return projects
      .filter((p) => p.isFeatured)
      .map((p) => ({
        ...p,
        thumbnailUrl: !p.thumbnailUrl || p.thumbnailUrl.includes('example.com') ? '' : p.thumbnailUrl,
      }))
      .slice(0, 6);
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    return [];
  }
}
