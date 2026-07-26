import { NextResponse } from 'next/server';

import {
  createSkillController,
  getSkillsController,
} from '@/controllers/skill.controller';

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
  try {
    const body = await request.json();

    const data = skillSchema.parse(body);

    const skill = await createSkillController(data);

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
