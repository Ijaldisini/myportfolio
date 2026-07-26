import * as aboutRepository from '@/repositories/about.repository';

export async function getAbout() {
  return aboutRepository.getAbout();
}

export async function updateAboutService(data: any) {
  return aboutRepository.updateAbout(data);
}
