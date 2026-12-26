import { NextResponse } from 'next/server';

import {
  getDashboardStatsController,
  getRecentExperiencesController,
  getRecentProjectsController,
} from '@/controllers/dashboard.controller';
import { verifyAdmin } from '@/lib/auth/admin';

export async function GET() {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;

  try {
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
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to load dashboard summary.',
      },
      { status: 500 },
    );
  }
}
