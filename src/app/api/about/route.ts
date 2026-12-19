import { NextRequest, NextResponse } from 'next/server';
import {
  getAboutController,
  updateAboutController,
} from '@/controllers/about.controller';

import { aboutSchema } from '@/validations/about.validation';

export async function GET() {
  const about = await getAboutController();

  return NextResponse.json(about);
}

export async function PUT(request: NextRequest) {
  const body = await request.json();

  const result = aboutSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        errors: result.error.flatten(),
      },
      {
        status: 400,
      },
    );
  }

  const about = await updateAboutController(result.data);

  return NextResponse.json({
    success: true,
    message: 'About updated successfully.',
    data: about,
  });
}
