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

export async function createProject(data: ProjectRequest) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.create({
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

    const techStackIds = data.techStackIds ?? [];
    if (techStackIds.length > 0) {
      await tx.projectTechStack.createMany({
        data: techStackIds.map((techStackId) => ({
          projectId: project.id,
          techStackId,
        })),
      });
    }

    return project;
  });
}

export async function updateProject(id: string, data: ProjectRequest) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.update({
      where: { id },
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

    const techStackIds = data.techStackIds ?? [];
    await tx.projectTechStack.deleteMany({
      where: { projectId: id },
    });

    if (techStackIds.length > 0) {
      await tx.projectTechStack.createMany({
        data: techStackIds.map((techStackId) => ({
          projectId: id,
          techStackId,
        })),
      });
    }

    return project;
  });
}

export async function deleteProject(id: string) {
  return prisma.project.delete({
    where: { id },
  });
}
