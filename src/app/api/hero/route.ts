import { NextRequest, NextResponse } from 'next/server';
import {
  getHeroController,
  updateHeroController,
} from '@/controllers/hero.controller';
import { heroSchema } from '@/validations/hero.validation';

export async function GET() {
  const hero = await getHeroController();

  return NextResponse.json(hero);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const result = heroSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        errors: result.error.flatten(),
      },
      {
        status: 400,
      },
    );
  }

  return NextResponse.json({
    success: true,
    message: 'Validation Passed',
    data: result.data,
  });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();

  const result = heroSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        errors: result.error.flatten(),
      },
      {
        status: 400,
      },
    );
  }

  const hero = await updateHeroController(result.data);

  return NextResponse.json({
    success: true,
    message: 'Hero updated successfully',
    data: hero,
  });
}
