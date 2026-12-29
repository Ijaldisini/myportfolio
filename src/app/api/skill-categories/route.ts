import { rejectUntrustedOrigin } from '@/lib/csrf';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

import {
  createSkillCategoryController,
  getSkillCategoriesController,
} from '@/controllers/skill-category.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { SkillCategoryDomainError } from '@/services/skill-category.service';
import { skillCategorySchema } from '@/validations/skill-category.validation';

export async function GET() {
  try {
    const data = await getSkillCategoriesController();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch skill categories.',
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

    const category = await createSkillCategoryController(result.data);
    revalidatePath('/');

    return NextResponse.json(
      {
        success: true,
        message: 'Skill category created successfully.',
        data: category,
      },
      {
        status: 201,
      },
    );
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
        message: error instanceof Error ? error.message : 'Failed to create skill category.',
      },
      {
        status: 400,
      },
    );
  }
}
