import { NextRequest, NextResponse } from 'next/server';

import {
  deleteExperienceController,
  getExperienceController,
  updateExperienceController,
} from '@/controllers/experience.controller';

import { experienceSchema } from '@/validations/experience.validation';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  const data = await getExperienceController(id);

  return NextResponse.json(data);
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  const body = await request.json();

  const result = experienceSchema.safeParse(body);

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

  const experience = await updateExperienceController(id, result.data);

  return NextResponse.json({
    success: true,
    message: 'Experience updated successfully.',
    data: experience,
  });
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  await deleteExperienceController(id);

  return NextResponse.json({
    success: true,
    message: 'Experience deleted successfully.',
  });
}
