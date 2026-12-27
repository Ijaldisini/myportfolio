import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextResponse } from 'next/server';

import {
  createProjectImageController,
  getProjectImagesController,
} from '@/controllers/project-image.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { projectImageSchema } from '@/validations/project-image.validation';

export async function GET() {
  try {
    const images = await getProjectImagesController();

    return NextResponse.json(images);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch project images.',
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

    const data = projectImageSchema.parse(body);

    const image = await createProjectImageController(data);

    return NextResponse.json(
      {
        success: true,
        message: 'Project image created successfully.',
        data: image,
      },
      {
        status: 201,
      },
    );
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create project image.',
      },
      {
        status: 400,
      },
    );
  }
}
