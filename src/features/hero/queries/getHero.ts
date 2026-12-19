import { getHeroController } from '@/controllers/hero.controller';

export async function getHero() {
  return getHeroController();
}
