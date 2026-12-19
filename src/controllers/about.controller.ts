import * as aboutService from '@/services/about.service';
import { AboutRequest } from '@/types/about';

export async function getAboutController() {
  return aboutService.getAbout();
}

export async function updateAboutController(data: AboutRequest) {
  return aboutService.updateAboutService(data);
}
