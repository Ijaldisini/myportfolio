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

export function getSkillById(id: string) {
  return prisma.skill.findUnique({
    where: { id },
    include: {
      category: true,
    },
  });
}

export function findSkillByNameInsensitive(name: string, excludeId?: string) {
  return prisma.skill.findFirst({
    where: {
      name: {
        equals: name,
        mode: 'insensitive',
      },
      ...(excludeId ? { id: { not: excludeId } } : {}),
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
    include: {
      category: true,
    },
  });
}

export function updateSkill(id: string, data: SkillRequest) {
  return prisma.skill.update({
    where: { id },
    data: {
      categoryId: data.categoryId,
      name: data.name,
      iconName: data.iconName,
    },
    include: {
      category: true,
    },
  });
}

export function deleteSkill(id: string) {
  return prisma.skill.delete({
    where: { id },
  });
}
