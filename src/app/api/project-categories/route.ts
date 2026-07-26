import { NextResponse } from 'next/server';

import {
  createProjectCategoryController,
  getProjectCategoriesController,
} from '@/controllers/project-category.controller';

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
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      {
        status: 400,
      },
    );
  }
}
