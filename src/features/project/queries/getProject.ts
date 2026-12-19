import { getProjectsController } from '@/controllers/project.controller';

export async function getProject() {
  return getProjectsController();
}
