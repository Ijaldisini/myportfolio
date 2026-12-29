import { rejectUntrustedOrigin } from '@/lib/csrf';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

import {
  createExperienceController,
  getExperiencesController,
} from '@/controllers/experience.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { experienceSchema } from '@/validations/experience.validation';

export async function GET() {
  try {
    const data = await getExperiencesController();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch experiences.',
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const body = await request.json();

    const result = experienceSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Experience validation failed.',
          issues: result.error.issues.map((issue) => ({
            path: issue.path.map(String),
            message: issue.message,
          })),
          errors: result.error.flatten(),
        },
        {
          status: 400,
        },
      );
    }

    const experience = await createExperienceController(result.data);
    revalidatePath('/');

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
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create experience.',
      },
      {
        status: 400,
      },
    );
  }
}
