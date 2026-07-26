import { prisma } from '@/lib/prisma/client';

import { SkillRequest } from '@/types/skill';

export function getSkills() {
  return prisma.skill.findMany({
    include: {
      category: true,
    },
    orderBy: {
      name: 'asc',
    },
  });
}

export function createSkill(data: SkillRequest) {
  return prisma.skill.create({
    data: {
      categoryId: data.categoryId,
      name: data.name,
      iconName: data.iconName,
    },
  });
}
