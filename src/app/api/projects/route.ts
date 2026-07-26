import { NextResponse } from 'next/server';

import {
  createProjectController,
  getProjectsController,
} from '@/controllers/project.controller';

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
  try {
    const body = await request.json();

    const data = projectSchema.parse(body);

    const project = await createProjectController(data);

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
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      {
        status: 400,
      },
    );
  }
}
