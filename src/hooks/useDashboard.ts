'use client';

import { useApi } from './useApi';

type DashboardResponse = {
  stats: {
    totalProjects: number;
    totalExperiences: number;
    totalCertificates: number;
    totalSkills: number;
  };

  recentProjects: {
    id: string;
    title: string;
  }[];

  recentExperiences: {
    id: string;
    title: string;
    company: string;
  }[];
};

export function useDashboard() {
  return useApi<DashboardResponse>('/api/dashboard');
}
