import { NextResponse } from 'next/server';

import {
  createTechStackController,
  getTechStacksController,
} from '@/controllers/tech-stack.controller';

import { techStackSchema } from '@/validations/tech-stack.validation';

export async function GET() {
  try {
    const techStacks = await getTechStacksController();

    return NextResponse.json(techStacks);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch tech stacks.',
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

    const data = techStackSchema.parse(body);

    const techStack = await createTechStackController(data);

    return NextResponse.json(
      {
        success: true,
        message: 'Tech stack created successfully.',
        data: techStack,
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
