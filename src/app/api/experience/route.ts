import { NextRequest, NextResponse } from 'next/server';

import {
  createExperienceController,
  getExperiencesController,
} from '@/controllers/experience.controller';

import { experienceSchema } from '@/validations/experience.validation';

export async function GET() {
  const data = await getExperiencesController();

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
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

  const experience = await createExperienceController(result.data);

  return NextResponse.json(
    {
      success: true,
      message: 'Experience created successfully.',
      data: experience,
    },
    {
      status: 201,
    },
  );
}
