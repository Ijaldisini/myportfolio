import { NextResponse } from 'next/server';

import { loginController } from '@/controllers/auth.controller';

import { loginSchema } from '@/validations/auth.validation';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error.issues[0].message,
        },
        {
          status: 400,
        },
      );
    }

    const data = validation.data;

    const { data: session, error } = await loginController(
      data.email,
      data.password,
    );

    if (error) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        {
          status: 401,
        },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Login successful.',
      data: session,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Invalid request.',
      },
      {
        status: 400,
      },
    );
  }
}
