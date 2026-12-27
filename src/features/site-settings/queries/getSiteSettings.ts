import { getSiteSettingsController } from '@/controllers/site-settings.controller';

export async function getSiteSettings() {
  return getSiteSettingsController();
}