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
  console.log('CATEGORY ID =>', data.categoryId);

  const category = await prisma.projectCategory.findUnique({
    where: {
      id: data.categoryId,
    },
  });

  console.log('CATEGORY =>', category);

  return prisma.techStack.create({
    data: {
      categoryId: data.categoryId,
      name: data.name,
      iconName: data.iconName ?? null,
    },
  });
}
