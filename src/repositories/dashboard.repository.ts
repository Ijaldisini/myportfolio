import { prisma } from '@/lib/prisma/client';

export async function getDashboardStats() {
  const [totalProjects, totalExperiences, totalCertificates, totalSkills] =
    await Promise.all([
      prisma.project.count(),
      prisma.experience.count(),
      prisma.certificate.count(),
      prisma.techStack.count(),
    ]);

  return {
    totalProjects,
    totalExperiences,
    totalCertificates,
    totalSkills,
  };
}

export async function getRecentProjects() {
  return prisma.project.findMany({
    orderBy: {
      createdAt: 'desc',
    },
    take: 5,
  });
}

export async function getRecentExperiences() {
  return prisma.experience.findMany({
    orderBy: {
      createdAt: 'desc',
    },
    take: 5,
  });
}
