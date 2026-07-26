import * as aboutService from '@/services/about.service';

export async function getAbout() {
  return aboutService.getAbout();
}

export async function updateAboutController(data: any) {
  return aboutService.updateAboutService(data);
}
