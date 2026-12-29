import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextRequest, NextResponse } from 'next/server';

import {
  createCvController,
  getCvController,
} from '@/controllers/cv.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { BodyError, boundedFormData } from '@/lib/bounded-body';
import { MULTIPART_MAX_BYTES } from '@/lib/upload-limits';
import { cleanupRetiredCvFile, CvUploadError, uploadCvFile } from '@/services/cv.service';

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
      ...(isAdmin ? { uploadedAt: cv.uploadedAt, createdAt: cv.createdAt, updatedAt: cv.updatedAt } : {}),
    }));

    return NextResponse.json({ success: true, data });
  } catch {
    console.error('CV metadata lookup failed.');
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch CV metadata.',
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const formData = await boundedFormData(request, MULTIPART_MAX_BYTES);
    const file = formData.get('file');
    if (!(file instanceof File)) {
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
      // A failed response does not prove the database write did not commit.
      await cleanupRetiredCvFile(result.fileUrl);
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
        message: error instanceof BodyError || (error instanceof CvUploadError && error.status < 500)
          ? error.message : 'Failed to save CV metadata.',
      },
      { status: error instanceof CvUploadError || error instanceof BodyError ? error.status : 500 },
    );
  }
}