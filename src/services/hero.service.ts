import * as heroRepository from '@/repositories/hero.repository';
import { HeroRequest } from '@/types/hero';

export async function getHero() {
  return heroRepository.getHero();
}

export async function updateHeroService(data: HeroRequest) {
  return heroRepository.updateHero(data);
}
