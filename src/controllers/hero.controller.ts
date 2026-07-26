import * as heroService from '@/services/hero.service';

export async function getHero() {
  return heroService.getHero();
}

export async function updateHeroController(data: any) {
  return heroService.updateHeroService(data);
}
