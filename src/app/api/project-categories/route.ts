import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextResponse } from 'next/server';

import {
  createProjectCategoryController,
  getProjectCategoriesController,
} from '@/controllers/project-category.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { projectCategorySchema } from '@/validations/project-category.validation';

export async function GET() {
  try {
    const categories = await getProjectCategoriesController();

    return NextResponse.json(categories);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch categories.',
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

    const data = projectCategorySchema.parse(body);

    const category = await createProjectCategoryController(data.name);

    return NextResponse.json(
      {
        success: true,
        message: 'Category created successfully.',
        data: category,
      },
      {
        status: 201,
      },
    );
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create category.',
      },
      {
        status: 400,
      },
    );
  }
}
