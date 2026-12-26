import { NextRequest, NextResponse } from 'next/server';

import {
  createCvController,
  getCvController,
} from '@/controllers/cv.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { CvUploadError, uploadCvFile, deleteCvFile } from '@/services/cv.service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope');

    let isAdmin = false;
    if (scope === 'admin') {
      const auth = await verifyAdmin();
      if (auth.response) return auth.response;
      isAdmin = true;
    }

    const cvs = await getCvController();
    const data = cvs.map((cv) => ({
      id: cv.id,
      fileName: cv.fileName,
      fileUrl: cv.fileUrl,
      fileSize: cv.fileSize != null ? Number(cv.fileSize) : null,
      uploadedAt: cv.uploadedAt,
      ...(isAdmin ? { createdAt: cv.createdAt, updatedAt: cv.updatedAt } : {}),
    }));

    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch CV metadata.',
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json(
        { success: false, message: 'No file provided.' },
        { status: 400 },
      );
    }

    const result = await uploadCvFile(file);

    // Create record after successful storage upload.
    let created;
    try {
      created = await createCvController(result);
    } catch (createError) {
      // DB creation failed: remove the newly uploaded orphan object.
      const cleanup = await deleteCvFile(result.fileUrl);
      if (!cleanup.success) {
        console.error('Orphan CV cleanup failed after create error: %s', cleanup.error);
      }
      throw createError;
    }
    return NextResponse.json({
      success: true,
      message: 'CV uploaded successfully.',
      data: {
        ...created,
        fileSize: created.fileSize != null ? Number(created.fileSize) : null,
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to save CV metadata.',
      },
      { status: error instanceof CvUploadError ? error.status : 400 },
    );
  }
}