import { rejectUntrustedOrigin } from '@/lib/csrf';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

import {
  deleteExperienceController,
  getExperienceController,
  updateExperienceController,
} from '@/controllers/experience.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { experienceSchema } from '@/validations/experience.validation';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid experience ID.',
        },
        { status: 400 },
      );
    }

    const data = await getExperienceController(id);

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          message: 'Experience not found.',
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch experience.',
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const { id } = await params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid experience ID.',
        },
        { status: 400 },
      );
    }

    const existing = await getExperienceController(id);
    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message: 'Experience not found.',
        },
        { status: 404 },
      );
    }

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

    const experience = await updateExperienceController(id, result.data);
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: 'Experience updated successfully.',
      data: experience,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update experience.',
      },
      { status: 400 },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const { id } = await params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid experience ID.',
        },
        { status: 400 },
      );
    }

    const existing = await getExperienceController(id);
    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message: 'Experience not found.',
        },
        { status: 404 },
      );
    }

    await deleteExperienceController(id);
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: 'Experience deleted successfully.',
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete experience.',
      },
      { status: 500 },
    );
  }
}
