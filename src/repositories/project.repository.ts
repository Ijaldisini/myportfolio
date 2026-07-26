import { prisma } from '@/lib/prisma/client';
import { ProjectRequest } from '@/types/project';

export function getProjects() {
  return prisma.project.findMany({
    include: {
      category: true,
      techStacks: {
        include: {
          techStack: true,
        },
      },
      images: true,
    },
    orderBy: {
      displayOrder: 'asc',
    },
  });
}

export function createProject(data: ProjectRequest) {
  return prisma.project.create({
    data: {
      categoryId: data.categoryId,
      title: data.title,
      slug: data.slug,
      shortDescription: data.shortDescription,
      fullDescription: data.fullDescription,
      thumbnailUrl: data.thumbnailUrl,
      githubUrl: data.githubUrl ?? null,
      demoUrl: data.demoUrl ?? null,
      architecture: data.architecture,
      role: data.role,
      status: data.status,
      lessonsLearned: data.lessonsLearned,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      isFeatured: data.isFeatured,
      displayOrder: data.displayOrder,
    },
  });
}
