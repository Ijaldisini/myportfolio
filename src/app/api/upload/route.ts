import { NextResponse } from 'next/server';

import { uploadImageController } from '@/controllers/storage.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { ImageUploadError, ImageUploadPurpose } from '@/services/storage.service';

export async function POST(request: Request) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;

  try {
    const formData = await request.formData();

    const file = formData.get('file');
    const rawPurpose = formData.get('purpose');
    if (rawPurpose !== null && rawPurpose !== 'certificate-image') {
      return NextResponse.json({ success: false, message: 'Unsupported upload purpose.' }, { status: 400 });
    }
    const purpose: ImageUploadPurpose = rawPurpose === 'certificate-image' ? 'certificate-image' : 'image';

    if (!(file instanceof File)) {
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

    const imageUrl = await uploadImageController(file, purpose);

    return NextResponse.json({
      success: true,
      data: imageUrl,
    });
  } catch (error) {
    if (error instanceof ImageUploadError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status },
      );
    }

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
