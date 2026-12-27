import { rejectUntrustedOrigin } from '@/lib/csrf';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

import {
  deleteSkillCategoryController,
  updateSkillCategoryController,
} from '@/controllers/skill-category.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { SkillCategoryDomainError } from '@/services/skill-category.service';
import { skillCategorySchema } from '@/validations/skill-category.validation';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PUT(request: Request, { params }: RouteContext) {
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
          message: 'Invalid skill category ID.',
        },
        { status: 400 },
      );
    }

    const body = await request.json();
    const result = skillCategorySchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Skill category validation failed.',
          issues: result.error.issues.map((issue) => ({
            path: issue.path.map(String),
            message: issue.message,
          })),
          errors: result.error.flatten(),
        },
        { status: 400 },
      );
    }

    const category = await updateSkillCategoryController(id, result.data);
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: 'Skill category updated successfully.',
      data: category,
    });
  } catch (error: unknown) {
    if (error instanceof SkillCategoryDomainError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
          ...(error.field
            ? {
                issues: [{ path: [error.field], message: error.message }],
              }
            : {}),
        },
        { status: error.status },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update skill category.',
      },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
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
          message: 'Invalid skill category ID.',
        },
        { status: 400 },
      );
    }

    await deleteSkillCategoryController(id);
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: 'Skill category deleted successfully.',
    });
  } catch (error: unknown) {
    if (error instanceof SkillCategoryDomainError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.status },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete skill category.',
      },
      { status: 500 },
    );
  }
}
