import { getAboutController } from '@/controllers/about.controller';

export async function getAbout() {
  return getAboutController();
}
