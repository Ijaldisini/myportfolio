import { prisma } from '@/lib/prisma/client';

export function getProjectCategories() {
  return prisma.projectCategory.findMany({
    orderBy: {
      name: 'asc',
    },
  });
}

export function createProjectCategory(name: string) {
  return prisma.projectCategory.create({
    data: {
      name,
    },
  });
}
