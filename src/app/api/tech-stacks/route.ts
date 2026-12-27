import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextResponse } from 'next/server';

import {
  createTechStackController,
  getTechStacksController,
} from '@/controllers/tech-stack.controller';
import { verifyAdmin } from '@/lib/auth/admin';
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
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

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
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create tech stack.',
      },
      {
        status: 400,
      },
    );
  }
}
