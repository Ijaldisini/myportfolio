import { prisma } from '@/lib/prisma/client';

import { ProjectImageRequest } from '@/types/project-image';

export function getProjectImages() {
  return prisma.projectImage.findMany({
    include: {
      project: true,
    },
    orderBy: {
      displayOrder: 'asc',
    },
  });
}

export function createProjectImage(data: ProjectImageRequest) {
  return prisma.projectImage.create({
    data: {
      projectId: data.projectId,
      imageUrl: data.imageUrl,
      caption: data.caption ?? null,
      displayOrder: data.displayOrder,
    },
  });
}
