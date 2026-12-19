import * as aboutRepository from '@/repositories/about.repository';
import { AboutRequest } from '@/types/about';

export async function getAbout() {
  return aboutRepository.getAbout();
}

export async function updateAboutService(data: AboutRequest) {
  return aboutRepository.updateAbout(data);
}
