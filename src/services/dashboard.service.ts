import * as dashboardRepository from '@/repositories/dashboard.repository';

export async function getDashboardStatsService() {
  return dashboardRepository.getDashboardStats();
}

export async function getRecentProjectsService() {
  return dashboardRepository.getRecentProjects();
}

export async function getRecentExperiencesService() {
  return dashboardRepository.getRecentExperiences();
}
