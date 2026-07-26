import { NextResponse } from 'next/server';

import {
  createSkillCategoryController,
  getSkillCategoriesController,
} from '@/controllers/skill-category.controller';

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
  try {
    const body = await request.json();

    const data = skillCategorySchema.parse(body);

    const result = await createSkillCategoryController(data);

    return NextResponse.json(
      {
        success: true,
        message: 'Skill category created successfully.',
        data: result,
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
