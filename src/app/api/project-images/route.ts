import { NextResponse } from 'next/server';

import {
  createProjectImageController,
  getProjectImagesController,
} from '@/controllers/project-image.controller';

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
