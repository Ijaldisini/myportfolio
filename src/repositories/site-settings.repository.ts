import { prisma } from '@/lib/prisma/client';
import type { SiteSettings } from '@/lib/generated/prisma/client';
import type { SiteSettingsRequest } from '@/types/site-settings';

const SINGLETON_KEY = 'global';

export async function getSiteSettings(): Promise<SiteSettings | null> {
  return prisma.siteSettings.findUnique({ where: { key: SINGLETON_KEY } });
}

export async function upsertSiteSettings(data: SiteSettingsRequest) {
  const payload = {
    brandName: data.brandName,
    tagline: data.tagline,
    description: data.description ?? null,
    email: data.email ?? null,
    instagramUrl: data.instagramUrl ?? null,
    linkedinUrl: data.linkedinUrl ?? null,
    githubUrl: data.githubUrl ?? null,
  };

  return prisma.siteSettings.upsert({
    where: { key: SINGLETON_KEY },
    create: { key: SINGLETON_KEY, ...payload },
    update: payload,
  });
}
