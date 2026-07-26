import { prisma } from '@/lib/prisma/client';
import type { Hero } from "@/lib/generated/prisma/client";

export async function getHero() {
  return prisma.hero.findFirst();
}

export async function updateHero(data: Partial<Hero>) {
  const hero = await prisma.hero.findFirst();

  if (!hero) return null;

  return prisma.hero.update({
    where: {
      id: hero.id,
    },
    data,
  });
}
