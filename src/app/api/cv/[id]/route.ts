import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

import {
  deleteCvController,
  getCvByIdController,
  updateCvController,
} from '@/controllers/cv.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { CvUploadError, uploadCvFile, deleteCvFile } from '@/services/cv.service';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function errorStatus(error: unknown): number {
  return error instanceof CvUploadError ? error.status : 400;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid CV ID.' },
        { status: 400 },
      );
    }

    const existing = await getCvByIdController(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'CV not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...existing,
        fileSize: existing.fileSize != null ? Number(existing.fileSize) : null,
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Failed to fetch CV.' },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid CV ID.' },
        { status: 400 },
      );
    }

    const existing = await getCvByIdController(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'CV not found.' },
        { status: 404 },
      );
    }

    const formData = await request.formData();
    const rawFileName = formData.get('fileName');
    const fileName = typeof rawFileName === 'string' ? rawFileName.trim() : undefined;
    const rawFile = formData.get('file');
    const file = rawFile instanceof File && rawFile.size > 0 ? rawFile : null;

    if (!fileName && !file) {
      return NextResponse.json(
        { success: false, message: 'Nothing to update.' },
        { status: 400 },
      );
    }

    if (fileName !== undefined && fileName.length === 0) {
      return NextResponse.json(
        { success: false, message: 'File name cannot be empty.' },
        { status: 400 },
      );
    }

    let newUrl: string | undefined;
    let newSize: number | undefined;
    if (file) {
      const uploaded = await uploadCvFile(file);
      newUrl = uploaded.fileUrl;
      newSize = uploaded.fileSize;
    }

    let result;
    try {
      result = await updateCvController(id, {
        fileName,
        fileUrl: newUrl,
        fileSize: newSize,
      });
    } catch (updateError) {
      // DB update failed: remove the newly uploaded orphan object.
      if (newUrl) {
        const cleanup = await deleteCvFile(newUrl);
        if (!cleanup.success) {
          console.error('Orphan CV cleanup failed after update error: %s', cleanup.error);
        }
      }
      throw updateError;
    }

    // Delete old storage object only after DB update succeeded.
    if (newUrl && existing.fileUrl && existing.fileUrl !== newUrl) {
      const cleanup = await deleteCvFile(existing.fileUrl);
      if (!cleanup.success) {
        console.error('Old CV cleanup failed for CV %s: %s', id, cleanup.error);
      }
    }

    revalidatePath('/');
    return NextResponse.json({
      success: true,
      message: 'CV updated successfully.',
      data: {
        ...result,
        fileSize: result.fileSize != null ? Number(result.fileSize) : null,
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Failed to update CV.' },
      { status: errorStatus(error) },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid CV ID.' },
        { status: 400 },
      );
    }

    const existing = await getCvByIdController(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'CV not found.' },
        { status: 404 },
      );
    }

    await deleteCvController(id);

    revalidatePath('/');
    return NextResponse.json({
      success: true,
      message: 'CV deleted successfully.',
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Failed to delete CV.' },
      { status: 500 },
    );
  }
}