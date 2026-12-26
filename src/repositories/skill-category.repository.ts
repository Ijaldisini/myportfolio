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

export function getSkillCategoryById(id: string) {
  return prisma.skillCategory.findUnique({
    where: { id },
    include: {
      skills: true,
    },
  });
}

export function findSkillCategoryByNameInsensitive(name: string, excludeId?: string) {
  return prisma.skillCategory.findFirst({
    where: {
      name: {
        equals: name,
        mode: 'insensitive',
      },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
}

export function createSkillCategory(data: SkillCategoryRequest) {
  return prisma.skillCategory.create({
    data: {
      name: data.name,
    },
    include: {
      skills: true,
    },
  });
}

export function updateSkillCategory(id: string, data: SkillCategoryRequest) {
  return prisma.skillCategory.update({
    where: { id },
    data: {
      name: data.name,
    },
    include: {
      skills: true,
    },
  });
}

export function deleteSkillCategory(id: string) {
  return prisma.skillCategory.delete({
    where: { id },
  });
}
