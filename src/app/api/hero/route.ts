import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  getHeroController,
  updateHeroController,
} from '@/controllers/hero.controller';
import { heroSchema } from '@/validations/hero.validation';
import { verifyAdmin } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma/client';

export async function GET() {
  const hero = await getHeroController();
  return NextResponse.json(hero);
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const result = heroSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          errors: result.error.flatten(),
        },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Validation Passed',
      data: result.data,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Invalid JSON payload' },
      { status: 400 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 },
      );
    }

    const adminUser = await prisma.adminUser.findUnique({
      where: { supabaseUserId: user.id },
      select: { id: true },
    });

    if (!adminUser) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Admin access required' },
        { status: 403 },
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: 'Invalid JSON payload' },
        { status: 400 },
      );
    }

    const result = heroSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          errors: result.error.flatten(),
        },
        { status: 400 },
      );
    }

    const hero = await updateHeroController(result.data);

    if (!hero) {
      return NextResponse.json(
        { success: false, message: 'Hero record not found' },
        { status: 404 },
      );
    }

    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: 'Hero updated successfully',
      data: hero,
    });
  } catch (error) {
    console.error('Error updating hero:', error);
    return NextResponse.json(
      { success: false, message: 'Internal Server Error' },
      { status: 500 },
    );
  }
}
