import * as heroService from '@/services/hero.service';
import { HeroRequest } from '@/types/hero';

export async function getHeroController() {
  return heroService.getHero();
}

export async function updateHeroController(data: HeroRequest) {
  return heroService.updateHeroService(data);
}
