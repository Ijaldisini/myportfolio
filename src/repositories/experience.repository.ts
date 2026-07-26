import { prisma } from '@/lib/prisma/client';

import type { Prisma } from '@/lib/generated/prisma/client';

export async function getExperiences() {
  return prisma.experience.findMany({
    orderBy: {
      startDate: 'desc',
    },
  });
}

export async function getExperienceById(id: string) {
  return prisma.experience.findUnique({
    where: {
      id,
    },
  });
}

export async function createExperience(
  data: Prisma.ExperienceUncheckedCreateInput,
) {
  return prisma.experience.create({
    data,
  });
}

export async function updateExperience(
  id: string,
  data: Prisma.ExperienceUncheckedUpdateInput,
) {
  return prisma.experience.update({
    where: {
      id,
    },
    data,
  });
}

export async function deleteExperience(id: string) {
  return prisma.experience.delete({
    where: {
      id,
    },
  });
}
