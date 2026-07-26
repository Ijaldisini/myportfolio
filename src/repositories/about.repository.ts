import { prisma } from '@/lib/prisma/client';
import type { About } from '@/lib/generated/prisma/client';

export async function getAbout() {
  return prisma.about.findFirst();
}

export async function updateAbout(data: Partial<About>) {
  const about = await prisma.about.findFirst();

  if (!about) {
    return null;
  }

  return prisma.about.update({
    where: {
      id: about.id,
    },
    data,
  });
}
