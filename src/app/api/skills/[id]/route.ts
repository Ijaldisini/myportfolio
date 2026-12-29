import { rejectUntrustedOrigin } from '@/lib/csrf';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

import {
  deleteSkillController,
  getSkillController,
  updateSkillController,
} from '@/controllers/skill.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { SkillDomainError } from '@/services/skill.service';
import { skillSchema } from '@/validations/skill.validation';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid skill ID.',
        },
        { status: 400 },
      );
    }

    const skill = await getSkillController(id);
    if (!skill) {
      return NextResponse.json(
        {
          success: false,
          message: 'Skill not found.',
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: skill,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch skill.',
      },
      { status: 500 },
    );
  }
}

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
          message: 'Invalid skill ID.',
        },
        { status: 400 },
      );
    }

    const body = await request.json();
    const result = skillSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Skill validation failed.',
          issues: result.error.issues.map((issue) => ({
            path: issue.path.map(String),
            message: issue.message,
          })),
          errors: result.error.flatten(),
        },
        { status: 400 },
      );
    }

    const skill = await updateSkillController(id, result.data);
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: 'Skill updated successfully.',
      data: skill,
    });
  } catch (error: unknown) {
    if (error instanceof SkillDomainError) {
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
        message: error instanceof Error ? error.message : 'Failed to update skill.',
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
          message: 'Invalid skill ID.',
        },
        { status: 400 },
      );
    }

    await deleteSkillController(id);
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: 'Skill deleted successfully.',
    });
  } catch (error: unknown) {
    if (error instanceof SkillDomainError) {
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
        message: error instanceof Error ? error.message : 'Failed to delete skill.',
      },
      { status: 500 },
    );
  }
}
