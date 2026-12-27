import * as siteSettingsService from '@/services/site-settings.service';
import type { SiteSettingsRequest } from '@/types/site-settings';

export async function getSiteSettingsController() {
  return siteSettingsService.getSiteSettings();
}

export async function updateSiteSettingsController(data: SiteSettingsRequest) {
  return siteSettingsService.updateSiteSettingsService(data);
}
