import { z } from 'zod';
import { siteSettingsSchema } from '@/validations/site-settings.validation';

export type SiteSettingsRequest = z.infer<typeof siteSettingsSchema>;

export type SiteSettingsRecord = Required<
  Pick<SiteSettingsRequest, 'brandName' | 'tagline'>
> & {
  description: SiteSettingsRequest['description'];
  email: SiteSettingsRequest['email'];
  instagramUrl: SiteSettingsRequest['instagramUrl'];
  linkedinUrl: SiteSettingsRequest['linkedinUrl'];
  githubUrl: SiteSettingsRequest['githubUrl'];
};

export type PublicSiteSettings = SiteSettingsRecord;
