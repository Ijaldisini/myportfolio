import { rejectUntrustedOrigin } from '@/lib/csrf';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

import {
  createSkillController,
  getSkillsController,
} from '@/controllers/skill.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { SkillDomainError } from '@/services/skill.service';
import { skillSchema } from '@/validations/skill.validation';

export async function GET() {
  try {
    const skills = await getSkillsController();

    return NextResponse.json(skills);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch skills.',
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

    const skill = await createSkillController(result.data);
    revalidatePath('/');

    return NextResponse.json(
      {
        success: true,
        message: 'Skill created successfully.',
        data: skill,
      },
      {
        status: 201,
      },
    );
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
        message: error instanceof Error ? error.message : 'Failed to create skill.',
      },
      {
        status: 400,
      },
    );
  }
}
