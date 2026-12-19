import { NextResponse } from 'next/server';

import {
  getDashboardStatsController,
  getRecentProjectsController,
  getRecentExperiencesController,
} from '@/controllers/dashboard.controller';

export async function GET() {
  const [stats, recentProjects, recentExperiences] = await Promise.all([
    getDashboardStatsController(),
    getRecentProjectsController(),
    getRecentExperiencesController(),
  ]);

  return NextResponse.json({
    stats,
    recentProjects,
    recentExperiences,
  });
}
