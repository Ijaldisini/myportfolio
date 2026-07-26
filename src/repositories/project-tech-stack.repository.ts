import { prisma } from '@/lib/prisma/client';

import { ProjectTechStackRequest } from '@/types/project-tech-stack';

export function getProjectTechStacks() {
  return prisma.projectTechStack.findMany({
    include: {
      project: true,
      techStack: true,
    },
  });
}

export function createProjectTechStack(data: ProjectTechStackRequest) {
  return prisma.projectTechStack.create({
    data: {
      projectId: data.projectId,
      techStackId: data.techStackId,
    },
  });
}
