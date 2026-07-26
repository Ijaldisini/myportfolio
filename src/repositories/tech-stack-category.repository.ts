import { prisma } from '@/lib/prisma/client';
import { TechStackCategoryRequest } from '@/types/tech-stack-category';

export function getTechStackCategories() {
  return prisma.techStackCategory.findMany({
    orderBy: {
      name: 'asc',
    },
  });
}

export function createTechStackCategory(data: TechStackCategoryRequest) {
  return prisma.techStackCategory.create({
    data,
  });
}
