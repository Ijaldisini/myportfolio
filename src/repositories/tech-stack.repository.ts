import { prisma } from '@/lib/prisma/client';
import { TechStackRequest } from '@/types/tech-stack';

export function getTechStacks() {
  return prisma.techStack.findMany({
    include: {
      category: true,
    },
    orderBy: {
      name: 'asc',
    },
  });
}

export async function createTechStack(data: TechStackRequest) {
  return prisma.techStack.create({
    data: {
      categoryId: data.categoryId,
      name: data.name,
      iconName: data.iconName ?? null,
    },
  });
}
