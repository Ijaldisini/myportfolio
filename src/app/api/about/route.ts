import { rejectUntrustedOrigin } from '@/lib/csrf';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

import {
  getAboutController,
  updateAboutController,
} from '@/controllers/about.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { aboutSchema } from '@/validations/about.validation';

export async function GET() {
  try {
    const about = await getAboutController();

    return NextResponse.json(about);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch about data.',
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const body = await request.json();

    const result = aboutSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'About validation failed.',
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

    const about = await updateAboutController(result.data);
    if (!about) {
      return NextResponse.json(
        {
          success: false,
          message: 'About record not found.',
        },
        { status: 404 },
      );
    }

    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: 'About updated successfully.',
      data: about,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update about data.',
      },
      { status: 400 },
    );
  }
}
