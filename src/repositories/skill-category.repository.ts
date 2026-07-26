import { prisma } from '@/lib/prisma/client';

import { SkillCategoryRequest } from '@/types/skill-category';

export function getSkillCategories() {
  return prisma.skillCategory.findMany({
    include: {
      skills: true,
    },
    orderBy: {
      name: 'asc',
    },
  });
}

export function createSkillCategory(data: SkillCategoryRequest) {
  return prisma.skillCategory.create({
    data: {
      name: data.name,
    },
  });
}
