import { NextResponse } from 'next/server';

import {
  createTechStackCategoryController,
  getTechStackCategoriesController,
} from '@/controllers/tech-stack-category.controller';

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
