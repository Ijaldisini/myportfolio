import * as heroRepository from '@/repositories/hero.repository';

export async function getHero() {
  return heroRepository.getHero();
}

export async function updateHeroService(data: any) {
  return heroRepository.updateHero(data);
}
