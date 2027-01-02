import { APP_NAME } from '@/lib/constants';
import * as siteSettingsRepository from '@/repositories/site-settings.repository';
import type {
  PublicSiteSettings,
  SiteSettingsRecord,
  SiteSettingsRequest,
} from '@/types/site-settings';

export const DEFAULT_SITE_SETTINGS: SiteSettingsRecord = {
  brandName: APP_NAME,
  tagline: 'Selalu belajar untuk menjadi lebih baik lagi.',
  description: null,
  email: 'radityafd07@gmail.com',
  instagramUrl: 'https://instagram.com/rdtyazall',
  linkedinUrl: 'https://linkedin.com/in/raditya-fahrizal',
  githubUrl: 'https://github.com/ijaldisini',
};

function toPublicSiteSettings(record: SiteSettingsRecord | null): PublicSiteSettings {
  const base = record ?? DEFAULT_SITE_SETTINGS;

  return {
    brandName: base.brandName,
    tagline: base.tagline,
    description: base.description ?? null,
    email: base.email ?? null,
    instagramUrl: base.instagramUrl ?? null,
    linkedinUrl: base.linkedinUrl ?? null,
    githubUrl: base.githubUrl ?? null,
  };
}

export async function getSiteSettings() {
  const record = await siteSettingsRepository.getSiteSettings();
  return toPublicSiteSettings(record);
}

export async function updateSiteSettingsService(data: SiteSettingsRequest) {
  const record = await siteSettingsRepository.upsertSiteSettings(data);
  return toPublicSiteSettings(record);
}
