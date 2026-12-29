import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextResponse } from 'next/server';

import { deleteProjectController, updateProjectController } from '@/controllers/project.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { projectSchema } from '@/validations/project.validation';
import { prisma } from '@/lib/prisma/client';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await Promise.resolve(context.params);
    const { id } = params;
    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
      return NextResponse.json({ success: false, message: 'Invalid project ID.' }, { status: 400 });
    }
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        category: true,
        techStacks: {
          include: {
            techStack: true,
          },
        },
        images: true,
      },
    });

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          message: 'Project not found.',
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: project,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch project.',
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const params = await Promise.resolve(context.params);
    const { id } = params;

    const body = await request.json();

    const result = projectSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Project validation failed.',
          issues: result.error.issues.map((issue) => ({
            path: issue.path.map(String),
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    }

    const updatedProject = await updateProjectController(id, result.data);

    return NextResponse.json({
      success: true,
      message: 'Project updated successfully.',
      data: updatedProject,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update project.',
      },
      {
        status: 400,
      },
    );
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const params = await Promise.resolve(context.params);
    const { id } = params;

    await deleteProjectController(id);

    return NextResponse.json({
      success: true,
      message: 'Project deleted successfully.',
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete project.',
      },
      {
        status: 500,
      },
    );
  }
}
