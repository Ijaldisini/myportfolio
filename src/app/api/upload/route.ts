import { NextResponse } from 'next/server';

import { uploadImageController } from '@/controllers/storage.controller';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    console.log('========== FORM ==========');
    console.log([...formData.entries()]);

    const file = formData.get('file');

    console.log('FILE :', file);
    console.log('INSTANCE :', file instanceof File);

    if (!(file instanceof File)) {
      console.log('MASUK IF');

      return NextResponse.json(
        {
          success: false,
          message: 'File is required',
        },
        {
          status: 400,
        },
      );
    }

    console.log('SEBELUM CONTROLLER');

    const imageUrl = await uploadImageController(file);

    console.log('SETELAH CONTROLLER');

    return NextResponse.json({
      success: true,
      data: imageUrl,
    });
  } catch (error) {
    console.error('UPLOAD ERROR =>', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Upload failed',
      },
      {
        status: 500,
      },
    );
  }
}
