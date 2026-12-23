import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma/client';
import { projectSchema } from '@/validations/project.validation';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await Promise.resolve(context.params);
    const { id } = params;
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
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: project,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch project.',
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await Promise.resolve(context.params);
    const { id } = params;
    const body = await request.json();
    
    const parsedData = projectSchema.parse(body);

    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        categoryId: parsedData.categoryId,
        title: parsedData.title,
        slug: parsedData.slug,
        shortDescription: parsedData.shortDescription,
        fullDescription: parsedData.fullDescription,
        thumbnailUrl: parsedData.thumbnailUrl,
        githubUrl: parsedData.githubUrl ?? null,
        demoUrl: parsedData.demoUrl ?? null,
        architecture: parsedData.architecture,
        role: parsedData.role,
        status: parsedData.status,
        lessonsLearned: parsedData.lessonsLearned,
        startDate: new Date(parsedData.startDate),
        endDate: parsedData.endDate ? new Date(parsedData.endDate) : null,
        isFeatured: parsedData.isFeatured,
        displayOrder: parsedData.displayOrder,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Project updated successfully.',
      data: updatedProject,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to update project.',
      },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await Promise.resolve(context.params);
    const { id } = params;

    await prisma.project.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: 'Project deleted successfully.',
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to delete project.',
      },
      { status: 500 }
    );
  }
}
