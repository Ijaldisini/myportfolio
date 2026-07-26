import { NextResponse } from 'next/server';

import {
  createProjectTechStackController,
  getProjectTechStacksController,
} from '@/controllers/project-tech-stack.controller';

import { projectTechStackSchema } from '@/validations/project-tech-stack.validation';

export async function GET() {
  try {
    const data = await getProjectTechStacksController();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch project tech stacks.',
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

    const data = projectTechStackSchema.parse(body);

    const result = await createProjectTechStackController(data);

    return NextResponse.json(
      {
        success: true,
        message: 'Project tech stack created successfully.',
        data: result,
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
