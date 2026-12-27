import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextResponse } from 'next/server';

import {
  createProjectController,
  getProjectsController,
} from '@/controllers/project.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { projectSchema } from '@/validations/project.validation';

export async function GET() {
  try {
    const projects = await getProjectsController();

    return NextResponse.json(projects);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch projects.',
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(request: Request) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const body = await request.json();

    const result = projectSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Project validation failed.',
          issues: result.error.issues.map((issue) => ({
            path: issue.path.map(String),
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    }

    const project = await createProjectController(result.data);

    return NextResponse.json(
      {
        success: true,
        message: 'Project created successfully.',
        data: project,
      },
      {
        status: 201,
      },
    );
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create project.',
      },
      {
        status: 400,
      },
    );
  }
}
