import { prisma } from '@/lib/prisma/client';

export async function getProjectBySlug(slug: string) {
  try {
    const project = await prisma.project.findUnique({
      where: { slug },
      include: {
        category: true,
        images: {
          orderBy: {
            displayOrder: 'asc',
          },
        },
        techStacks: {
          include: {
            techStack: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    if (!project) {
      return null;
    }

    return {
      ...project,
      thumbnailUrl: !project.thumbnailUrl || project.thumbnailUrl.includes('example.com') ? '' : project.thumbnailUrl,
      images: project.images.map((img) => ({
        ...img,
        imageUrl: !img.imageUrl || img.imageUrl.includes('example.com') ? '' : img.imageUrl,
      })),
    };
  } catch (error) {
    console.error(`Failed to fetch project with slug ${slug}:`, error);
    return null;
  }
}

export async function getAllProjectSlugs() {
  try {
    const projects = await prisma.project.findMany({
      select: {
        slug: true,
      },
    });
    return projects;
  } catch (error) {
    console.error('Failed to fetch project slugs:', error);
    return [];
  }
}
