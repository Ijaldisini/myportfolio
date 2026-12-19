import { prisma } from '@/lib/prisma/client';
import { AboutRequest } from '@/types/about';

export async function getAbout() {
  return prisma.about.findFirst();
}

export async function updateAbout(data: AboutRequest) {
  const about = await prisma.about.findFirst();

  if (!about) {
    return null;
  }

  return prisma.about.update({
    where: {
      id: about.id,
    },
    data: {
      fullName: data.fullName,
      headline: data.headline,
      bio: data.bio,
      profileImageUrl: data.profileImageUrl,
      location: data.location ?? null,
      email: data.email,
    },
  });
}
