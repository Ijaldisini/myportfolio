import * as dashboardService from '@/services/dashboard.service';

export async function getDashboardStatsController() {
  return dashboardService.getDashboardStatsService();
}

export async function getRecentProjectsController() {
  return dashboardService.getRecentProjectsService();
}

export async function getRecentExperiencesController() {
  return dashboardService.getRecentExperiencesService();
}
