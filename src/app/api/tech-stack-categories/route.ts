import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextResponse } from 'next/server';

import {
  createTechStackCategoryController,
  getTechStackCategoriesController,
} from '@/controllers/tech-stack-category.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { techStackCategorySchema } from '@/validations/tech-stack-category.validation';

export async function GET() {
  try {
    const categories = await getTechStackCategoriesController();

    return NextResponse.json(categories);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch tech stack categories.',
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

    const data = techStackCategorySchema.parse(body);

    const category = await createTechStackCategoryController(data);

    return NextResponse.json(
      {
        success: true,
        message: 'Tech stack category created successfully.',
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
        message: error instanceof Error ? error.message : 'Failed to create tech stack category.',
      },
      {
        status: 400,
      },
    );
  }
}
