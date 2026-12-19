'use client';

import { useApi } from './useApi';

export type HeroResponse = {
  title: string;
  subtitle: string;
  description: string;
};

export function useHero() {
  return useApi<HeroResponse>('/api/hero');
}
