import { NextResponse } from 'next/server';

import {
  createCvController,
  getCvController,
} from '@/controllers/cv.controller';

import { cvSchema } from '@/validations/cv.validation';

export async function GET() {
  const cv = await getCvController();

  if (!cv) {
    return NextResponse.json(null);
  }

  return NextResponse.json({
    ...cv,
    fileSize: Number(cv.fileSize),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const data = cvSchema.parse({
      ...body,
      fileSize: BigInt(body.fileSize),
    });

    const result = await createCvController(data);

    return NextResponse.json({
      success: true,
      message: 'CV uploaded successfully.',
      data: {
        ...result,
        fileSize: Number(result.fileSize),
      },
    });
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
